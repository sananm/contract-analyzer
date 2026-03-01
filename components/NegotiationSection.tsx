import type { ContractAnalysis } from "@/lib/schema";

type NegotiationSuggestion = ContractAnalysis["negotiationSuggestions"][number];

const PRIORITY_BADGE = {
  high:   "inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium bg-red-100 text-red-700",
  medium: "inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium bg-orange-100 text-orange-700",
  low:    "inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium bg-blue-100 text-blue-700",
} as const;

interface Props {
  negotiationSuggestions: NegotiationSuggestion[];
}

export function NegotiationSection({ negotiationSuggestions }: Props) {
  if (negotiationSuggestions.length === 0) return null;

  return (
    <section aria-label="Negotiation Suggestions">
      <h2 className="text-base font-semibold text-gray-900 mb-3">What to Negotiate</h2>
      <div className="space-y-3">
        {negotiationSuggestions.map((item, i) => (
          <div key={i} className="rounded-sm border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs text-gray-500">Clause: {item.clauseReference}</p>
              <span className={PRIORITY_BADGE[item.priority]}>
                {item.priority} priority
              </span>
            </div>
            <p className="text-sm text-gray-800">{item.suggestion}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
