import { EXAMPLE_CONTRACTS } from "@/lib/examples";

interface Props {
  onSelect: (text: string) => void;
}

export function ExampleContractButtons({ onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-2 mb-2">
      <span className="text-sm text-gray-500 self-center">Try an example:</span>
      {EXAMPLE_CONTRACTS.map((example) => (
        <button
          key={example.label}
          type="button"
          onClick={() => onSelect(example.text)}
          className="text-sm px-3 py-1 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 transition-colors"
        >
          {example.label}
        </button>
      ))}
    </div>
  );
}
