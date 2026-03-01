import { z } from "zod";
import { zodToJsonSchema } from "subconscious";

export const ClauseSchema = z.object({
  title: z.string().describe("Short clause title"),
  originalText: z.string().describe("Verbatim text from the contract"),
  plainEnglish: z
    .string()
    .describe("Plain-English explanation of what this clause means"),
  riskLevel: z
    .enum(["high", "medium", "low"])
    .describe("Risk level of this clause"),
  favorability: z
    .enum(["you", "counterparty", "balanced"])
    .describe("Who this clause favors"),
  isRedFlag: z.boolean().describe("Whether this is a red flag clause"),
});

export const ObligationSchema = z.object({
  party: z
    .enum(["you", "counterparty"])
    .describe("Which party has this obligation"),
  description: z.string().describe("What the obligation requires"),
  deadline: z
    .string()
    .optional()
    .describe("Deadline if present, e.g. '30 days after signing'"),
});

export const RedFlagSchema = z.object({
  description: z.string().describe("What the red flag is"),
  severity: z
    .enum(["high", "medium", "low"])
    .describe("Severity of the red flag"),
  clauseReference: z.string().describe("Which clause this refers to"),
});

export const NegotiationSuggestionSchema = z.object({
  clauseReference: z.string().describe("Which clause to negotiate"),
  suggestion: z.string().describe("Specific negotiation suggestion"),
  priority: z
    .enum(["high", "medium", "low"])
    .describe("How important this negotiation is"),
});

export const ContractAnalysisSchema = z.object({
  contractType: z
    .string()
    .describe(
      "Type of contract, e.g. employment, lease, NDA, ToS, service agreement"
    ),
  overallRisk: z.object({
    level: z.enum(["high", "medium", "low"]),
    reasoning: z
      .string()
      .describe("Why this overall risk level was assigned"),
  }),
  summary: z
    .string()
    .describe("Plain-English summary of what the user is agreeing to"),
  clauses: z
    .array(ClauseSchema)
    .describe("Key clauses from the contract"),
  obligations: z
    .array(ObligationSchema)
    .describe("Obligations for each party"),
  redFlags: z.array(RedFlagSchema).describe("Red flag clauses"),
  missingProtections: z
    .array(z.string())
    .describe(
      "Standard protections expected for this contract type that are absent"
    ),
  negotiationSuggestions: z
    .array(NegotiationSuggestionSchema)
    .describe("Suggested negotiation points"),
});

export type ContractAnalysis = z.infer<typeof ContractAnalysisSchema>;

export const contractAnalysisJsonSchema = zodToJsonSchema(
  ContractAnalysisSchema,
  "ContractAnalysis"
);
