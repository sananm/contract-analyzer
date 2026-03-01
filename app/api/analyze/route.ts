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

  // 3. Call Subconscious SDK via streaming (much faster than polling)
  try {
    const client = getSubconsciousClient();
    const stream = await client.stream({
      engine: "tim",
      input: {
        instructions: buildInstructions(contractText),
        tools: [],
        answerFormat: contractAnalysisJsonSchema,
      },
    });

    // Collect all stream chunks into the full answer
    let answer = "";
    for await (const event of stream) {
      if (event.type === "delta") {
        answer += event.content;
      }
    }

    // Parse the collected JSON answer
    const result = JSON.parse(answer);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Subconscious SDK error:", err);
    return NextResponse.json(
      { error: true, message: "Analysis failed, please try again", code: "sdk_error" },
      { status: 500 }
    );
  }
}
