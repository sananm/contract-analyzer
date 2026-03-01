import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSubconsciousClient } from "@/lib/subconscious";
import { contractAnalysisJsonSchema } from "@/lib/schema";
import { buildInstructions } from "@/lib/prompt";
import type { ContractAnalysis } from "@/lib/schema";

export const maxDuration = 60;

const RequestSchema = z.object({
  contractText: z
    .string()
    .min(100, "Contract text is too short (minimum 100 characters)")
    .max(50000, "Contract text exceeds the 50,000 character limit"),
});

/** Parse a field that might be a JSON string or already parsed */
function parseField<T>(value: unknown, fallback: T): T {
  if (typeof value === "string") {
    try { return JSON.parse(value) as T; } catch { return fallback; }
  }
  return (value as T) ?? fallback;
}

/** Normalize the SDK response to match our ContractAnalysis schema */
function normalizeResponse(raw: Record<string, unknown>): ContractAnalysis {
  let overallRisk: ContractAnalysis["overallRisk"];
  if (typeof raw.overallRisk === "string") {
    const text = raw.overallRisk;
    const level = text.toLowerCase().startsWith("high") ? "high"
      : text.toLowerCase().startsWith("medium") ? "medium"
      : "low";
    const reasoning = text.replace(/^(high|medium|low)\s*[–—-]\s*/i, "");
    overallRisk = { level, reasoning };
  } else if (raw.overallRisk && typeof raw.overallRisk === "object") {
    const obj = raw.overallRisk as Record<string, unknown>;
    overallRisk = {
      level: (typeof obj.level === "string" ? obj.level.toLowerCase() : "medium") as "high" | "medium" | "low",
      reasoning: String(obj.reasoning ?? ""),
    };
  } else {
    overallRisk = { level: "medium", reasoning: "Unable to determine risk level." };
  }

  const clauses = parseField(raw.clauses, []).map((c: Record<string, unknown>) => ({
    title: String(c.title ?? ""),
    originalText: String(c.originalText ?? ""),
    plainEnglish: String(c.plainEnglish ?? ""),
    riskLevel: (String(c.riskLevel ?? "medium").toLowerCase()) as "high" | "medium" | "low",
    favorability: (String(c.favorability ?? "balanced").toLowerCase()) as "you" | "counterparty" | "balanced",
    isRedFlag: Boolean(c.isRedFlag),
  }));

  const obligations = parseField(raw.obligations, []);
  let normalizedObligations: ContractAnalysis["obligations"];
  if (Array.isArray(obligations)) {
    normalizedObligations = obligations.map((o: Record<string, unknown>) => ({
      party: (String(o.party ?? "you").toLowerCase()) as "you" | "counterparty",
      description: String(o.description ?? ""),
      deadline: o.deadline ? String(o.deadline) : undefined,
    }));
  } else if (typeof obligations === "object" && obligations !== null) {
    const obj = obligations as Record<string, unknown>;
    normalizedObligations = [];
    const yourObligations = parseField(obj.you, []) as string[];
    const theirObligations = parseField(obj.counterparty, []) as string[];
    yourObligations.forEach((desc: string) =>
      normalizedObligations.push({ party: "you", description: String(desc) })
    );
    theirObligations.forEach((desc: string) =>
      normalizedObligations.push({ party: "counterparty", description: String(desc) })
    );
  } else {
    normalizedObligations = [];
  }

  const redFlags = parseField(raw.redFlags, []).map((f: Record<string, unknown>) => ({
    description: String(f.description ?? f.clause ?? ""),
    severity: (String(f.severity ?? "medium").toLowerCase()) as "high" | "medium" | "low",
    clauseReference: String(f.clauseReference ?? f.clause ?? ""),
  }));

  const missingProtections = parseField(raw.missingProtections, []).map((p: unknown) => String(p));

  const negotiationSuggestions = parseField(raw.negotiationSuggestions, []).map((s: Record<string, unknown>) => ({
    clauseReference: String(s.clauseReference ?? s.clause ?? ""),
    suggestion: String(s.suggestion ?? ""),
    priority: (String(s.priority ?? "medium").toLowerCase()) as "high" | "medium" | "low",
  }));

  return {
    contractType: String(raw.contractType ?? "Unknown"),
    overallRisk,
    summary: String(raw.summary ?? ""),
    clauses,
    obligations: normalizedObligations,
    redFlags,
    missingProtections,
    negotiationSuggestions,
  };
}

export async function POST(req: NextRequest) {
  // 1. Parse JSON body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: true, message: "Invalid JSON body", code: "invalid_json" },
      { status: 400 }
    );
  }

  // 2. Validate input
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid input";
    return NextResponse.json(
      { error: true, message, code: "validation_error" },
      { status: 400 }
    );
  }

  const { contractText } = parsed.data;

  // 3. Stream from Subconscious SDK → stream to client (keeps connection alive)
  try {
    const client = getSubconsciousClient();
    const subconsciousStream = await client.stream({
      engine: "tim-gpt",
      input: {
        instructions: buildInstructions(contractText),
        tools: [],
        answerFormat: contractAnalysisJsonSchema,
      },
    });

    // Create a ReadableStream that pipes Subconscious deltas to the client
    const encoder = new TextEncoder();
    const responseStream = new ReadableStream({
      async start(controller) {
        try {
          let answer = "";
          for await (const event of subconsciousStream) {
            if (event.type === "delta") {
              answer += event.content;
              // Send a keepalive ping to prevent timeout
              controller.enqueue(encoder.encode(" "));
            }
          }

          // Parse and normalize the final result
          let raw = JSON.parse(answer);
          if (raw.answer && typeof raw.answer === "string") {
            try { raw = JSON.parse(raw.answer); } catch { /* use raw as-is */ }
          } else if (raw.answer && typeof raw.answer === "object") {
            raw = raw.answer;
          }
          const result = normalizeResponse(raw);

          // Send the actual JSON result as the final chunk
          controller.enqueue(encoder.encode(JSON.stringify(result)));
          controller.close();
        } catch (err) {
          console.error("Stream processing error:", err);
          controller.enqueue(encoder.encode(JSON.stringify({
            error: true, message: "Analysis failed, please try again", code: "sdk_error"
          })));
          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (err) {
    console.error("Subconscious SDK error:", err);
    return NextResponse.json(
      { error: true, message: "Analysis failed, please try again", code: "sdk_error" },
      { status: 500 }
    );
  }
}
