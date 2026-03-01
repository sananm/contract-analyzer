interface Props {
  summary: string;
}

export function SummaryCard({ summary }: Props) {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-sm p-4">
      <h3 className="text-sm font-semibold text-blue-900 mb-2 uppercase tracking-wide">Summary</h3>
      <p className="text-sm text-blue-900 leading-relaxed">{summary}</p>
    </div>
  );
}
