
"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type Payment = {
  _id: string;
  bookingId?: string;
  transactionId?: string;
  serviceTitle?: string;
  customerName?: string;
  customerEmail?: string;
  amount?: number;
  currency?: string;
  paymentStatus?: string;
  paidAt?: string;
};

/* ---------- Icons ---------- */

function Icon({
  d,
  className = "h-5 w-5",
}: {
  d: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  wallet:
    "M3 7a2 2 0 012-2h13v4M3 7v10a2 2 0 002 2h14a1 1 0 001-1v-3M3 7h15a2 2 0 012 2v2h-4a2 2 0 100 4h4",

  receipt:
    "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6",

  calendar:
    "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 012 2v14H3V6a2 2 0 012-2z",

  wrench:
    "M14.7 6.3a4 4 0 005 5l-8.4 8.4a2.1 2.1 0 01-3-3l8.4-8.4a4 4 0 00-2-2zM14.7 6.3L17 4",

  alert:
    "M12 9v4m0 4h.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",

  hash:
    "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18",

  mail:
    "M3 5h18v14H3zM3 6l9 7 9-7",
};

/* ---------- Summary Card ---------- */

function SummaryCard({
  title,
  value,
  description,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: string;
  color: "emerald" | "blue" | "violet";
}) {
  const colors = {
    emerald: {
      icon: "bg-emerald-500/10 text-emerald-400 ring-emerald-400/20",
      glow: "bg-emerald-500/10",
      hover: "hover:border-emerald-400/30",
    },
    blue: {
      icon: "bg-sky-500/10 text-sky-400 ring-sky-400/20",
      glow: "bg-sky-500/10",
      hover: "hover:border-sky-400/30",
    },
    violet: {
      icon: "bg-violet-500/10 text-violet-400 ring-violet-400/20",
      glow: "bg-violet-500/10",
      hover: "hover:border-violet-400/30",
    },
  };

  return (
    <div
      className={`group relative min-w-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B1020] p-5 transition-all duration-300 ${colors[color].hover} sm:p-6`}
    >
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-3xl ${colors[color].glow}`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 sm:text-sm">
            {title}
          </p>

          <h2 className="mt-3 break-all text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {value}
          </h2>

          <p className="mt-2 text-[11px] text-slate-500 sm:text-xs">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12 ${colors[color].icon}`}
        >
          <Icon d={icon} className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Status Badge ---------- */

function StatusBadge({ status }: { status?: string }) {
  const paid = status?.toLowerCase() === "paid";

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize ring-1 ring-inset sm:text-xs ${
        paid
          ? "bg-emerald-500/10 text-emerald-400 ring-emerald-400/20"
          : "bg-slate-500/10 text-slate-400 ring-slate-400/20"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          paid ? "bg-emerald-400" : "bg-slate-400"
        }`}
      />
      {status || "Unknown"}
    </span>
  );
}

/* ---------- Avatar ---------- */

function Avatar({ name }: { name?: string }) {
  const letter = (name || "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-sky-500/20 text-sm font-semibold text-sky-300 ring-1 ring-white/10">
      {letter}
    </div>
  );
}

/* ---------- Customer ---------- */

function Customer({
  name,
  email,
}: {
  name?: string;
  email?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={name} />

      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-slate-200 sm:text-sm">
          {name || "Unknown Customer"}
        </p>

        <p
          className="mt-1 flex items-center gap-1.5 truncate text-[10px] text-slate-500 sm:text-xs"
          title={email || ""}
        >
          <Icon d={ICONS.mail} className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {email || "No email available"}
          </span>
        </p>
      </div>
    </div>
  );
}

/* ---------- Payment Details ---------- */

function PaymentDetails({
  payment,
}: {
  payment: Payment;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 ring-1 ring-inset ring-sky-400/20">
          <Icon d={ICONS.wrench} className="h-4 w-4" />
        </span>

        <p className="max-w-[200px] break-words text-xs font-semibold text-white">
          {payment.serviceTitle || "Unknown Service"}
        </p>
      </div>

      <div className="mt-3 space-y-2 pl-1">
        <div className="flex min-w-0 items-center gap-2">
          <Icon
            d={ICONS.hash}
            className="h-3 w-3 shrink-0 text-slate-500"
          />
          <span className="shrink-0 text-[9px] uppercase text-slate-500">
            Booking
          </span>
          <span
            className="min-w-0 truncate text-[10px] text-slate-400"
            title={payment.bookingId || ""}
          >
            {payment.bookingId || "—"}
          </span>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <Icon
            d={ICONS.receipt}
            className="h-3 w-3 shrink-0 text-slate-500"
          />
          <span className="shrink-0 text-[9px] uppercase text-slate-500">
            Transaction
          </span>
          <span
            className="min-w-0 cursor-help truncate text-[10px] text-sky-400 transition-colors hover:text-sky-300"
            title={payment.transactionId || "No transaction ID"}
          >
            {payment.transactionId || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Main Component ---------- */

export default function TechnicianEarningsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* Fetch Payments */

  useEffect(() => {
    let cancelled = false;

    const loadPayments = async () => {
      try {
        const res = await fetch(`${API_URL}/payments`, {
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Failed to load earnings");
        }

        const data: Payment[] = await res.json();

        if (!cancelled) {
          setPayments(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Could not load earnings. Is the server running on port 5000?"
          );
          toast.error("Could not load earnings.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPayments();

    return () => {
      cancelled = true;
    };
  }, []);

  /* Calculations */

  const amountOf = (payment: Payment) =>
    Number(payment.amount) || 0;

  const total = payments.reduce(
    (sum, payment) => sum + amountOf(payment),
    0
  );

  const now = new Date();

  const thisMonth = payments.filter((payment) => {
    if (!payment.paidAt) return false;

    const date = new Date(payment.paidAt);

    return (
      !Number.isNaN(date.getTime()) &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const monthTotal = thisMonth.reduce(
    (sum, payment) => sum + amountOf(payment),
    0
  );

  const formatDate = (value?: string) => {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString("en-US", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070A12] px-3 py-6 text-white sm:px-5 sm:py-8 lg:px-8">

      {/* Background Glow */}

      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-sky-500/[0.08] blur-[120px]" />

      <div className="relative mx-auto w-full max-w-7xl">

        {/* Heading */}

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-400 ring-1 ring-inset ring-emerald-400/20 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              FINANCIAL OVERVIEW
            </span>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              My Earnings
            </h1>

            <p className="mt-2 max-w-lg text-xs leading-6 text-slate-400 sm:text-sm">
              Track your service payments, transactions and earnings in one place.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-[10px] font-medium text-slate-300 sm:text-xs">
              Earnings Overview
            </span>
          </div>
        </div>

        {/* Error */}

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-xs text-red-300 sm:text-sm"
          >
            <Icon d={ICONS.alert} className="h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Three Column Summary */}

        <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">

          <SummaryCard
            title="Total Earned"
            value={loading ? "..." : `$${total.toFixed(2)}`}
            description="Total recorded payment amount"
            icon={ICONS.wallet}
            color="emerald"
          />

          <SummaryCard
            title="Paid Jobs"
            value={loading ? "..." : payments.length}
            description="Total payment records"
            icon={ICONS.receipt}
            color="blue"
          />

          <SummaryCard
            title="This Month"
            value={loading ? "..." : `$${monthTotal.toFixed(2)}`}
            description="Earnings during this month"
            icon={ICONS.calendar}
            color="violet"
          />

        </div>

        {/* Payment History */}

        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B1020]/90 shadow-2xl shadow-black/20">

          {/* Table Header */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-5 sm:px-6">

            <div>
              <h2 className="text-base font-semibold text-white sm:text-lg">
                Payment History
              </h2>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                View your payment records and transaction details.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5 text-[10px] font-medium text-slate-300 ring-1 ring-inset ring-white/10 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              {payments.length} Records
            </span>

          </div>

          {/* Loading */}

          {loading && (
            <div className="flex flex-col items-center gap-3 py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400/20 border-t-sky-400" />

              <p className="text-xs text-slate-400">
                Loading payment history...
              </p>
            </div>
          )}

          {/* Empty State */}

          {!loading && payments.length === 0 && !error && (
            <div className="flex flex-col items-center px-4 py-20 text-center">

              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-400 ring-1 ring-white/10">
                <Icon d={ICONS.receipt} className="h-7 w-7" />
              </div>

              <h3 className="text-sm font-semibold text-white sm:text-base">
                No earnings yet
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                Your payment records will appear here once customers complete their payments.
              </p>

            </div>
          )}

          {/* Payment Records */}

          {!loading && payments.length > 0 && (
            <>
              {/* Desktop Table */}

              <div className="hidden overflow-x-auto md:block">

                <table className="w-full min-w-[950px] text-left text-sm">

                  <thead>
                    <tr className="border-b border-white/[0.07] bg-white/[0.025] text-[10px] uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4 font-medium">
                        Payment Date
                      </th>

                      <th className="px-5 py-4 font-medium">
                        Service & IDs
                      </th>

                      <th className="px-5 py-4 font-medium">
                        Customer
                      </th>

                      <th className="px-5 py-4 text-right font-medium">
                        Amount
                      </th>

                      <th className="px-5 py-4 font-medium">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.05]">

                    {payments.map((payment) => (
                      <tr
                        key={payment._id}
                        className="transition-colors duration-200 hover:bg-white/[0.025]"
                      >

                        <td className="whitespace-nowrap px-5 py-5 text-xs text-slate-400">
                          {formatDate(payment.paidAt)}
                        </td>

                        <td className="max-w-[280px] px-5 py-5">
                          <PaymentDetails payment={payment} />
                        </td>

                        <td className="max-w-[230px] px-5 py-5">
                          <Customer
                            name={payment.customerName}
                            email={payment.customerEmail}
                          />
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-right">
                          <p className="text-sm font-semibold tabular-nums text-white">
                            {payment.amount != null
                              ? `$${Number(payment.amount).toFixed(2)}`
                              : "—"}
                          </p>

                          <p className="mt-1 text-[9px] font-medium uppercase tracking-wider text-slate-500">
                            {payment.currency || "USD"}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <StatusBadge status={payment.paymentStatus} />
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>
              </div>

              {/* Mobile Payment Cards */}

              <div className="divide-y divide-white/[0.06] md:hidden">

                {payments.map((payment) => (
                  <div
                    key={payment._id}
                    className="space-y-4 p-4 transition-colors hover:bg-white/[0.02] sm:p-5"
                  >

                    {/* Service and Amount */}

                    <div className="flex items-start justify-between gap-3">

                      <div className="min-w-0 flex-1">
                        <PaymentDetails payment={payment} />
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold tabular-nums text-white">
                          {payment.amount != null
                            ? `$${Number(payment.amount).toFixed(2)}`
                            : "—"}
                        </p>

                        <p className="mt-1 text-[9px] uppercase tracking-wider text-slate-500">
                          {payment.currency || "USD"}
                        </p>
                      </div>

                    </div>

                    {/* Customer Details */}

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.025] p-3 ring-1 ring-inset ring-white/[0.05]">

                      <div className="min-w-0 flex-1">
                        <p className="mb-2 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                          Customer
                        </p>

                        <Customer
                          name={payment.customerName}
                          email={payment.customerEmail}
                        />
                      </div>

                      <StatusBadge status={payment.paymentStatus} />

                    </div>

                    {/* Date */}

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="flex items-center gap-2">
                        <Icon d={ICONS.calendar} className="h-3.5 w-3.5" />
                        Payment Date
                      </span>

                      <span className="font-medium text-slate-300">
                        {formatDate(payment.paidAt)}
                      </span>
                    </div>

                  </div>
                ))}

              </div>
            </>
          )}

          {/* Footer */}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] px-4 py-4 sm:px-6">

            <p className="text-[10px] text-slate-500 sm:text-xs">
              Showing{" "}
              <span className="font-semibold text-slate-300">
                {payments.length}
              </span>{" "}
              payment records
            </p>

            <p className="text-[10px] text-slate-600 sm:text-xs">
              FixMate Earnings Management
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}
