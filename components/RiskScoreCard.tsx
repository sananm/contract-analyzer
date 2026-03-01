import type { ContractAnalysis } from "@/lib/schema";

const riskConfig = {
  high:   { label: "High Risk",   colors: "bg-red-50 border-red-200 text-red-900",    dot: "bg-red-500" },
  medium: { label: "Medium Risk", colors: "bg-yellow-50 border-yellow-200 text-yellow-900", dot: "bg-yellow-500" },
  low:    { label: "Low Risk",    colors: "bg-green-50 border-green-200 text-green-900",  dot: "bg-green-500" },
} as const;

interface Props {
  level: ContractAnalysis["overallRisk"]["level"];
  reasoning: string;
}

export function RiskScoreCard({ level, reasoning }: Props) {
  const config = riskConfig[level];
  return (
    <div className={`border rounded-sm p-5 ${config.colors}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className={`inline-block w-3 h-3 rounded-full ${config.dot}`} />
        <span className="text-xl font-bold">{config.label}</span>
      </div>
      <p className="text-sm leading-relaxed">{reasoning}</p>
    </div>
  );
}
