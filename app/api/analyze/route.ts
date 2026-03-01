import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSubconsciousClient } from "@/lib/subconscious";
import { contractAnalysisJsonSchema } from "@/lib/schema";
import { buildInstructions } from "@/lib/prompt";

export const maxDuration = 60;

const RequestSchema = z.object({
  contractText: z
    .string()
    .min(100, "Contract text is too short (minimum 100 characters)")
    .max(50000, "Contract text exceeds the 50,000 character limit"),
});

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

  // 3. Call Subconscious SDK
  try {
    const client = getSubconsciousClient();
    const run = await client.run({
      engine: "tim",
      input: {
        instructions: buildInstructions(contractText),
        tools: [],
        answerFormat: contractAnalysisJsonSchema,
      },
      options: { awaitCompletion: true },
    });

    // 4. Check status before accessing result
    if (run.status !== "succeeded") {
      return NextResponse.json(
        { error: true, message: "Analysis failed, please try again", code: "analysis_failed" },
        { status: 500 }
      );
    }

    // 5. Return parsed answer — NOT JSON.parse(run.result?.answer)
    return NextResponse.json(run.result?.answer);
  } catch (err) {
    console.error("Subconscious SDK error:", err);
    return NextResponse.json(
      { error: true, message: "Analysis failed, please try again", code: "sdk_error" },
      { status: 500 }
    );
  }
}
