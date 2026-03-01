import type { ContractAnalysis } from "@/lib/schema";
import { RiskScoreCard } from "./RiskScoreCard";
import { SummaryCard } from "./SummaryCard";
import { RedFlagsSection } from "./RedFlagsSection";
import { ClauseList } from "./ClauseList";
import { NegotiationSection } from "./NegotiationSection";
import { MissingProtectionsSection } from "./MissingProtectionsSection";
import { ObligationsSection } from "./ObligationsSection";

interface Props {
  analysis: ContractAnalysis;
}

export function AnalysisResults({ analysis }: Props) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      {/* Contract type badge */}
      <div className="flex items-center gap-2">
        <span className="inline-block px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-xs">
          {analysis.contractType}
        </span>
      </div>

      {/* Overall risk — most visually prominent */}
      <RiskScoreCard level={analysis.overallRisk.level} reasoning={analysis.overallRisk.reasoning} />

      {/* Red flags — immediately after risk for maximum impact */}
      <RedFlagsSection redFlags={analysis.redFlags} />

      {/* Plain-English summary */}
      <SummaryCard summary={analysis.summary} />

      {/* Clause breakdown */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Clause Breakdown</h2>
        <ClauseList clauses={analysis.clauses} />
      </section>

      {/* What to negotiate */}
      <NegotiationSection negotiationSuggestions={analysis.negotiationSuggestions} />

      {/* Missing protections */}
      <MissingProtectionsSection missingProtections={analysis.missingProtections} />

      {/* Key obligations */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Key Obligations</h2>
        <ObligationsSection obligations={analysis.obligations} />
      </section>
    </div>
  );
}
