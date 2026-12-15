"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#05070D] px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0E121C] p-8 text-center shadow-2xl">
        <span
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-2xl font-semibold text-red-400"
        >
          !
        </span>

        <h1 className="mt-5 text-xl font-semibold text-slate-50">
          Something went wrong
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          An unexpected error occurred while loading this page. You can try
          again, or head back to the home page.
        </p>

        {error?.message ? (
          <p className="mt-4 break-words rounded-xl bg-black/30 px-4 py-3 text-left text-xs text-slate-500">
            {error.message}
          </p>
        ) : null}

        {error?.digest ? (
          <p className="mt-3 text-xs text-slate-600">
            Error code: {error.digest}
          </p>
        ) : null}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400"
          >
            Try again
          </button>

          <Link
            href="/"
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/5"
          >
            Go to home
          </Link>
        </div>
      </div>
    </main>
  );
}
