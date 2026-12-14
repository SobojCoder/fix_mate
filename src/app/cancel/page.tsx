import Link from 'next/link'

export default function Cancel() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1020] px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0E121C] p-8 text-center shadow-2xl">
        <span
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-2xl font-semibold text-slate-300"
        >
          ✕
        </span>

        <h1 className="mt-5 text-xl font-semibold text-slate-50">
          Payment cancelled
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          No charge was made. Your booking is still waiting for payment — you
          can pick up where you left off whenever you&apos;re ready.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/customer/my-booking"
            className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400"
          >
            Back to my bookings
          </Link>
          <Link
            href="/"
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/5"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
