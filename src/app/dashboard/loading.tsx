export default function DashboardLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      {/* Heading */}
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-white/10" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-white/5" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5"
          />
        ))}
      </div>

      {/* Table / list */}
      <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
      <div className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
    </div>
  );
}
