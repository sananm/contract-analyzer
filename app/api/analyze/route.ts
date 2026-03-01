import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSubconsciousClient } from "@/lib/subconscious";
import { contractAnalysisJsonSchema } from "@/lib/schema";
import { buildInstructions } from "@/lib/prompt";
import type { ContractAnalysis } from "@/lib/schema";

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
    const reasoning = text.replace(/^(high|medium|low)\s*[–—:_-]\s*/i, "");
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
    title: String(c.title || ""),
    originalText: String(c.originalText || ""),
    plainEnglish: String(c.plainEnglish || c.explanation || ""),
    riskLevel: (String(c.riskLevel || "medium").toLowerCase()) as "high" | "medium" | "low",
    favorability: (String(c.favorability || "balanced").toLowerCase()) as "you" | "counterparty" | "balanced",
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
    description: String(f.description || f.clause || ""),
    severity: (String(f.severity ?? "medium").toLowerCase()) as "high" | "medium" | "low",
    clauseReference: String(f.clauseReference || f.clause || ""),
  }));

  const missingProtections = parseField(raw.missingProtections, []).map((p: unknown) => String(p));

  const negotiationSuggestions = parseField(raw.negotiationSuggestions, []).map((s: Record<string, unknown>) => ({
    clauseReference: String(s.clauseReference || s.clause || ""),
    suggestion: String(s.suggestion || ""),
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

// POST: Create a new analysis run, return runId immediately
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: true, message: "Invalid JSON body", code: "invalid_json" },
      { status: 400 }
    );
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid input";
    return NextResponse.json(
      { error: true, message, code: "validation_error" },
      { status: 400 }
    );
  }

  const { contractText } = parsed.data;

  try {
    const client = getSubconsciousClient();
    const run = await client.run({
      engine: "tim-gpt",
      input: {
        instructions: buildInstructions(contractText),
        tools: [],
        answerFormat: contractAnalysisJsonSchema,
      },
    });

    // Returns immediately with runId — no waiting
    return NextResponse.json({ runId: run.runId });
  } catch (err) {
    console.error("Subconscious SDK error:", err);
    return NextResponse.json(
      { error: true, message: "Failed to start analysis. Please try again.", code: "sdk_error" },
      { status: 500 }
    );
  }
}

// GET: Poll for run status/result
export async function GET(req: NextRequest) {
  const runId = req.nextUrl.searchParams.get("runId");
  if (!runId) {
    return NextResponse.json(
      { error: true, message: "Missing runId", code: "validation_error" },
      { status: 400 }
    );
  }

  try {
    const client = getSubconsciousClient();
    const run = await client.get(runId);

    if (run.status === "succeeded" && run.result) {
      // Parse the answer string
      let raw: Record<string, unknown>;
      if (typeof run.result.answer === "string") {
        raw = JSON.parse(run.result.answer);
      } else {
        raw = run.result.answer as unknown as Record<string, unknown>;
      }
      const result = normalizeResponse(raw);
      return NextResponse.json({ status: "succeeded", result });
    }

    if (run.status === "failed" || run.status === "canceled" || run.status === "timed_out") {
      return NextResponse.json({ status: "failed" });
    }

    // Still processing
    return NextResponse.json({ status: run.status ?? "processing" });
  } catch (err) {
    console.error("Poll error:", err);
    return NextResponse.json(
      { error: true, message: "Failed to check status", code: "poll_error" },
      { status: 500 }
    );
  }
}
