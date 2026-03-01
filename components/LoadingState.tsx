export function LoadingState() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-4">
      <p className="text-sm text-gray-500 text-center animate-pulse">
        Analyzing your contract... This usually takes 15-30 seconds.
      </p>

      {/* Large risk card skeleton */}
      <div className="bg-white border border-gray-200 rounded-sm p-5 animate-pulse">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-3 h-3 rounded-full bg-gray-200" />
          <div className="h-5 bg-gray-200 rounded-xs w-24" />
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-gray-100 rounded-xs w-full" />
          <div className="h-3 bg-gray-100 rounded-xs w-3/4" />
        </div>
      </div>

      {/* Summary card skeleton */}
      <div className="bg-white border border-gray-200 rounded-sm p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded-xs w-1/4 mb-3" />
        <div className="space-y-2">
          <div className="h-3 bg-gray-100 rounded-xs w-full" />
          <div className="h-3 bg-gray-100 rounded-xs w-full" />
          <div className="h-3 bg-gray-100 rounded-xs w-2/3" />
        </div>
      </div>

      {/* Clause skeleton cards */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-sm p-4 animate-pulse">
          <div className="flex justify-between items-center mb-3">
            <div className="h-4 bg-gray-200 rounded-xs w-1/3" />
            <div className="flex gap-2">
              <div className="h-5 bg-gray-200 rounded-xs w-16" />
              <div className="h-5 bg-gray-200 rounded-xs w-20" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-100 rounded-xs w-full" />
            <div className="h-3 bg-gray-100 rounded-xs w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
