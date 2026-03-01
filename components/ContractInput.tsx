const MAX_CHARS = 50000;
const WARN_THRESHOLD = 45000;

interface ContractInputProps {
  text: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export function ContractInput({ text, onChange, onSubmit, isLoading }: ContractInputProps) {
  const count = text.length;
  const isOverLimit = count > MAX_CHARS;
  const isNearLimit = count >= WARN_THRESHOLD;
  const isDisabled = isLoading || isOverLimit || count === 0;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-4">
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        disabled={isLoading}
        placeholder="Paste your contract, terms of service, or legal agreement here..."
        rows={12}
        className="w-full p-4 border border-gray-200 rounded-sm resize-y font-mono text-sm text-gray-800 bg-white placeholder:text-gray-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
      />

      <div className="flex justify-between items-center mt-2">
        <span
          className={`text-sm tabular-nums transition-colors ${
            isOverLimit
              ? "text-red-600 font-semibold"
              : isNearLimit
              ? "text-orange-500 font-medium"
              : "text-gray-400"
          }`}
        >
          {count.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          {isOverLimit && " — over limit"}
        </span>

        <button
          onClick={onSubmit}
          disabled={isDisabled}
          className="w-full sm:w-auto px-6 py-2 bg-blue-700 text-white rounded-sm font-medium text-sm hover:bg-blue-800 active:bg-blue-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isLoading ? "Analyzing..." : "Analyze Contract"}
        </button>
      </div>
    </div>
  );
}
