
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShieldAlert,
  LockKeyhole,
  ArrowLeft,
  Home,
  ShieldCheck,
} from "lucide-react";
import { Suspense } from "react";

function UnauthorizedContent() {
  const searchParams = useSearchParams();

  const currentRole = searchParams.get("currentRole") || "User";
  const requiredRole = searchParams.get("requiredRole") || "Authorized User";

  const dashboardRoutes: Record<string, string> = {
    admin: "/dashboard/admin",
    technician: "/dashboard/technician",
    customer: "/dashboard/customer",
  };

  const dashboardPath =
    dashboardRoutes[currentRole.toLowerCase()] || "/";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#05070D] px-5 py-12">
      <div className="w-full max-w-xl text-center">

        {/* Icon */}
        <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-3xl border border-red-500/20 bg-red-500/10">
          <ShieldAlert size={48} className="text-red-400" />
          <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full border-4 border-[#05070D] bg-[#2563EB] text-white">
            <LockKeyhole size={16} />
          </span>
        </div>

        {/* Heading */}
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-red-400">
          Access Denied
        </p>

        <h1 className="mb-3 text-7xl font-extrabold text-white sm:text-8xl">
          403
        </h1>

        <h2 className="mb-4 text-2xl font-bold text-white sm:text-3xl">
          Unauthorized Access
        </h2>

        <p className="mx-auto mb-8 max-w-md text-sm leading-7 text-gray-400">
          You don&apos;t have the required permissions to access
          this page. Your current account role doesn&apos;t allow
          you to view this content.
        </p>

        {/* Role Information */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-[#0B1020] p-6 text-left">
          <h3 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck size={19} className="text-blue-400" />
            Permission Details
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-gray-400">
                Your Current Role
              </span>
              <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-sm font-semibold capitalize text-blue-400">
                {currentRole}
              </span>
            </div>

            <div className="h-px bg-white/10" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-gray-400">
                Required Role
              </span>
              <span className="rounded-lg bg-red-500/10 px-3 py-1.5 text-sm font-semibold capitalize text-red-400">
                {requiredRole}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={dashboardPath}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Home size={17} />
            My Dashboard
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>
        </div>

        <p className="mt-12 text-xs text-gray-600">
          © {new Date().getFullYear()} FixMate. All rights reserved.
        </p>
      </div>
    </main>
  );
}

export default function UnauthorizedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#05070D] text-gray-400">
          Loading...
        </div>
      }
    >
      <UnauthorizedContent />
    </Suspense>
  );
}
