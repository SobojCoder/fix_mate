export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#05070D] px-4">
      <div className="text-center">
        <div
          aria-hidden="true"
          className="mx-auto size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"
        />
        <p className="mt-4 text-sm text-slate-400">Loading…</p>
      </div>
    </div>
  );
}
