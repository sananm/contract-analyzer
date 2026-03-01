import type { ContractAnalysis } from "@/lib/schema";
import { ClauseCard } from "./ClauseCard";

interface Props {
  clauses: ContractAnalysis["clauses"];
}

export function ClauseList({ clauses }: Props) {
  if (clauses.length === 0) {
    return <p className="text-sm text-gray-500 italic">No notable clauses identified.</p>;
  }
  return (
    <div className="space-y-3">
      {clauses.map((clause, i) => (
        <ClauseCard key={i} clause={clause} />
      ))}
    </div>
  );
}
