import type { ContractAnalysis } from "@/lib/schema";

type Obligation = ContractAnalysis["obligations"][number];

function ObligationItem({ obligation }: { obligation: Obligation }) {
  return (
    <li className="text-sm text-gray-700 py-2 border-b border-gray-100 last:border-0">
      <p className="leading-relaxed">{obligation.description}</p>
      {obligation.deadline && (
        <p className="mt-1 text-xs font-medium text-orange-700 bg-orange-50 inline-block px-2 py-0.5 rounded-xs">
          Deadline: {obligation.deadline}
        </p>
      )}
    </li>
  );
}

function ObligationColumn({ title, obligations }: { title: string; obligations: Obligation[] }) {
  return (
    <div className="bg-white border border-gray-200 rounded-sm p-4">
      <h4 className="text-sm font-semibold text-gray-900 mb-3">{title}</h4>
      {obligations.length === 0 ? (
        <p className="text-sm text-gray-500 italic">None identified.</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {obligations.map((o, i) => (
            <ObligationItem key={i} obligation={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

interface Props {
  obligations: ContractAnalysis["obligations"];
}

export function ObligationsSection({ obligations }: Props) {
  const yours = obligations.filter((o) => o.party === "you");
  const theirs = obligations.filter((o) => o.party === "counterparty");
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <ObligationColumn title="Your Obligations" obligations={yours} />
      <ObligationColumn title="Their Obligations" obligations={theirs} />
    </div>
  );
}
