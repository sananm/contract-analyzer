import type { ContractAnalysis } from "@/lib/schema";

type RedFlag = ContractAnalysis["redFlags"][number];

const SEVERITY_CARD = {
  high:   "border-l-4 border-red-500 bg-red-50 p-4 rounded-r-sm",
  medium: "border-l-4 border-orange-400 bg-orange-50 p-4 rounded-r-sm",
  low:    "border-l-4 border-yellow-400 bg-yellow-50 p-4 rounded-r-sm",
} as const;

const SEVERITY_BADGE = {
  high:   "inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium bg-red-100 text-red-700",
  medium: "inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium bg-orange-100 text-orange-700",
  low:    "inline-flex items-center px-2 py-0.5 rounded-xs text-xs font-medium bg-yellow-100 text-yellow-700",
} as const;

interface Props {
  redFlags: RedFlag[];
}

export function RedFlagsSection({ redFlags }: Props) {
  if (redFlags.length === 0) return null;

  return (
    <section aria-label="Red Flags">
      <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <span className="text-red-500">&#9888;</span> Red Flags
      </h2>
      <div className="space-y-3">
        {redFlags.map((flag, i) => (
          <div key={i} className={SEVERITY_CARD[flag.severity]}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-gray-800 flex-1">{flag.description}</p>
              <span className={SEVERITY_BADGE[flag.severity]}>
                {flag.severity.toUpperCase()}
              </span>
            </div>
            {flag.clauseReference && (
              <p className="mt-1 text-xs text-gray-500">Clause: {flag.clauseReference}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
