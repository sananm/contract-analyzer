interface Props {
  missingProtections: string[];
}

export function MissingProtectionsSection({ missingProtections }: Props) {
  if (missingProtections.length === 0) return null;

  return (
    <section aria-label="Missing Protections">
      <h2 className="text-base font-semibold text-gray-900 mb-3">Missing Protections</h2>
      <ul className="space-y-2">
        {missingProtections.map((protection, i) => (
          <li key={i} className="flex items-start gap-3 rounded-sm bg-gray-50 border border-gray-200 p-3">
            <span className="text-yellow-500 mt-0.5 shrink-0" aria-hidden="true">&#9888;</span>
            <p className="text-sm text-gray-800">{protection}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
