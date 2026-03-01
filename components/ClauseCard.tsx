import type { ContractAnalysis } from "@/lib/schema";

type Clause = ContractAnalysis["clauses"][number];

const riskBadgeMap = {
  high:   "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low:    "bg-green-100 text-green-800",
} as const;

const favorabilityBadgeMap = {
  you:          { label: "Favors You",          color: "bg-blue-100 text-blue-800" },
  counterparty: { label: "Favors Counterparty", color: "bg-orange-100 text-orange-800" },
  balanced:     { label: "Balanced",            color: "bg-gray-100 text-gray-700" },
} as const;

interface Props {
  clause: Clause;
}

export function ClauseCard({ clause }: Props) {
  const favConfig = favorabilityBadgeMap[clause.favorability];

  return (
    <div className="bg-white border border-gray-200 rounded-sm p-4">
      <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
        <h4 className="text-sm font-semibold text-gray-900 flex-1 min-w-0">{clause.title}</h4>
        <div className="flex flex-wrap gap-1.5 shrink-0">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium ${riskBadgeMap[clause.riskLevel]}`}>
            {clause.riskLevel.charAt(0).toUpperCase() + clause.riskLevel.slice(1)} Risk
          </span>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium ${favConfig.color}`}>
            {favConfig.label}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-700 leading-relaxed">{clause.plainEnglish}</p>
    </div>
  );
}
