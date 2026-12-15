
"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type Payment = {
  _id: string;
  bookingId?: string;
  serviceTitle?: string;
  customerName?: string;
  customerEmail?: string;
  technicianName?: string;
  technicianEmail?: string;
  amount?: number;
  currency?: string;
  transactionId?: string;
  paymentStatus?: string;
  paidAt?: string;
};

/* ---------- Icons ---------- */

const Icon = ({
  d,
  className = "h-5 w-5",
}: {
  d: string;
  className?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const ICONS = {
  receipt:
    "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6",

  wallet:
    "M3 7a2 2 0 012-2h13v4M3 7v10a2 2 0 002 2h14a1 1 0 001-1v-3M3 7h15a2 2 0 012 2v2h-4a2 2 0 100 4h4",

  wrench:
    "M14.7 6.3a4 4 0 005 5l-8.4 8.4a2.1 2.1 0 01-3-3l8.4-8.4a4 4 0 00-2-2zM14.7 6.3L17 4",

  alert:
    "M12 9v4m0 4h.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
};

/* ---------- Avatar ---------- */

function Avatar({ name }: { name?: string }) {
  const letter =
    (name || "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/30 to-sky-500/20 text-sm font-semibold text-sky-200 ring-1 ring-white/10">
      {letter}
    </span>
  );
}

/* ---------- Person ---------- */

function Person({
  name,
  email,
}: {
  name?: string;
  email?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <Avatar name={name} />

      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-slate-100 sm:text-sm">
          {name || "—"}
        </p>

        <p className="truncate text-[10px] text-slate-500 sm:text-xs">
          {email || "—"}
        </p>
      </div>
    </div>
  );
}

/* ---------- Status Badge ---------- */

function StatusBadge({ status }: { status?: string }) {
  const paid = status === "paid";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium capitalize ring-1 ring-inset sm:px-2.5 sm:text-xs ${
        paid
          ? "bg-emerald-500/10 text-emerald-300 ring-emerald-400/25"
          : "bg-slate-500/10 text-slate-300 ring-slate-400/20"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          paid
            ? "bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400/70"
            : "bg-slate-400"
        }`}
      />

      {status || "paid"}
    </span>
  );
}

/* ---------- ID Chip ---------- */

function IdChip({
  value,
  tone,
}: {
  value?: string;
  tone: "blue" | "violet";
}) {
  const styles =
    tone === "blue"
      ? "bg-sky-500/10 text-sky-300 ring-sky-400/20"
      : "bg-violet-500/10 text-violet-300 ring-violet-400/20";

  return (
    <span className="group relative inline-block max-w-full">
      <span
        title={value || "—"}
        className={`inline-block max-w-[170px] cursor-pointer truncate rounded-md px-2 py-1 align-middle font-mono text-[11px] ring-1 ring-inset transition ${styles}`}
      >
        {value || "—"}
      </span>

      {value && (
        <span className="pointer-events-none invisible absolute bottom-full left-0 z-50 mb-2 max-w-[280px] break-all rounded-lg border border-white/10 bg-[#151B2B] px-3 py-2 font-mono text-xs text-white opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100">
          {value}
        </span>
      )}
    </span>
  );
}

/* ---------- Payment History Component ---------- */

export default function PaymentHistory({
  role,
}: {
  role: "customer" | "admin";
}) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ---------- Fetch Payments ---------- */

  useEffect(() => {
    let cancelled = false;

    const loadPayments = async () => {
      try {
        const res = await fetch(`${API_URL}/payments`, {
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Failed to load payments");
        }

        const data: Payment[] = await res.json();

        if (!cancelled) {
          setPayments(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Could not load payment history. Is the server running on port 5000?"
          );
          toast.error("Could not load payment history.");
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

  /* ---------- Calculations ---------- */

  const total = payments.reduce(
    (sum, payment) => sum + (Number(payment.amount) || 0),
    0
  );

  // Desktop table columns
  const columns = role === "admin" ? 7 : 6;

  const formatDate = (value?: string) =>
    value ? new Date(value).toLocaleString() : "—";

  /* ---------- Loading State ---------- */

  const loadingState = (
    <div className="flex flex-col items-center gap-3 py-16 sm:py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400/20 border-t-sky-400" />

      <p className="text-xs text-slate-400 sm:text-sm">
        Loading transactions...
      </p>
    </div>
  );

  /* ---------- Empty State ---------- */

  const emptyState = (
    <div className="mx-auto flex max-w-xs flex-col items-center py-16 text-center sm:py-20">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-400 ring-1 ring-white/10">
        <Icon d={ICONS.receipt} className="h-6 w-6" />
      </div>

      <h3 className="font-semibold text-white">
        No transactions found
      </h3>

      <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
        Your payment records will appear here.
      </p>
    </div>
  );

  /* ---------- Main UI ---------- */

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#070A12] px-3 py-5 text-slate-100 sm:px-5 sm:py-7 md:px-6 lg:px-8 xl:px-10">

      {/* Background Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-sky-500/10 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-7xl min-w-0">

        {/* ---------- Heading ---------- */}

        <div className="mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-3 py-1 text-[10px] font-medium text-sky-300 ring-1 ring-inset ring-sky-400/20 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            Financial Management
          </span>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:mt-4 sm:text-3xl lg:text-4xl">
            {role === "admin"
              ? "Transactions"
              : "Payment History"}
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-6 text-slate-400 sm:text-sm">
            {role === "admin"
              ? "Every payment made on the platform."
              : "All the payments you have made."}
          </p>
        </div>

        {/* ---------- Error ---------- */}

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl bg-red-500/10 p-4 text-xs text-red-300 ring-1 ring-inset ring-red-400/20 sm:text-sm"
          >
            <Icon
              d={ICONS.alert}
              className="mt-0.5 h-5 w-5 shrink-0"
            />

            <p>{error}</p>
          </div>
        )}

        {/* ---------- Summary Cards ---------- */}

        <div className="mb-6 grid grid-cols-1 gap-3 sm:mb-8 sm:grid-cols-2 sm:gap-4">

          {/* Total Payments */}

          <div className="relative min-w-0 overflow-hidden rounded-xl bg-white/[0.03] p-4 ring-1 ring-inset ring-white/10 transition hover:ring-sky-400/30 sm:rounded-2xl sm:p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-400 sm:text-sm">
                  Total Payments
                </p>

                <p className="mt-2 text-3xl font-semibold tabular-nums text-white sm:mt-3 sm:text-4xl">
                  {payments.length}
                </p>

                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  All recorded transactions
                </p>
              </div>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-300 ring-1 ring-inset ring-sky-400/20 sm:h-12 sm:w-12">
                <Icon d={ICONS.receipt} />
              </span>
            </div>

            <div className="pointer-events-none absolute -bottom-16 -right-10 h-40 w-40 rounded-full bg-sky-500/10 blur-3xl" />
          </div>

          {/* Total Amount */}

          <div className="relative min-w-0 overflow-hidden rounded-xl bg-white/[0.03] p-4 ring-1 ring-inset ring-white/10 transition hover:ring-emerald-400/30 sm:rounded-2xl sm:p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-400 sm:text-sm">
                  Total Amount
                </p>

                <p className="mt-2 break-all text-3xl font-semibold tabular-nums text-white sm:mt-3 sm:text-4xl">
                  ${total.toFixed(2)}
                </p>

                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  Total transaction amount
                </p>
              </div>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/20 sm:h-12 sm:w-12">
                <Icon d={ICONS.wallet} />
              </span>
            </div>

            <div className="pointer-events-none absolute -bottom-16 -right-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
          </div>
        </div>

        {/* ---------- Transaction History ---------- */}

        <div className="w-full min-w-0 overflow-hidden rounded-xl bg-white/[0.02] ring-1 ring-inset ring-white/10 sm:rounded-2xl">

          {/* Table Heading */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-3 py-4 sm:px-5 sm:py-5 lg:px-6">
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                Transaction History
              </h2>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                View and track all payment transactions.
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 ring-1 ring-inset ring-white/10 sm:text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              {payments.length} Records
            </span>
          </div>

          {/* ---------- Desktop & Tablet Table ---------- */}

          <div className="hidden w-full overflow-hidden md:block">
            <table className="w-full table-fixed text-left text-xs lg:text-sm">

              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-slate-500 lg:text-[11px]">

                  <th className="w-[15%] px-3 py-4 font-medium lg:px-5">
                    Payment Date
                  </th>

                  <th className="w-[20%] px-3 py-4 font-medium lg:px-5">
                    Service Details
                  </th>

                  <th className="w-[16%] px-3 py-4 font-medium lg:px-5">
                    Transaction ID
                  </th>

                  {role === "admin" && (
                    <th className="w-[19%] px-3 py-4 font-medium lg:px-5">
                      Customer
                    </th>
                  )}

                  <th className="w-[17%] px-3 py-4 font-medium lg:px-5">
                    Technician
                  </th>

                  <th className="w-[8%] px-2 py-4 text-right font-medium lg:px-4">
                    Amount
                  </th>

                  <th className="w-[10%] px-2 py-4 font-medium lg:px-4">
                    Status
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.05]">

                {loading && (
                  <tr>
                    <td colSpan={columns}>{loadingState}</td>
                  </tr>
                )}

                {!loading && payments.length === 0 && (
                  <tr>
                    <td colSpan={columns}>{emptyState}</td>
                  </tr>
                )}

                {!loading &&
                  payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >

                      {/* Payment Date */}

                      <td className="break-words px-3 py-4 text-slate-300 lg:px-5">
                        <span className="text-[11px] leading-5 lg:text-xs">
                          {formatDate(payment.paidAt)}
                        </span>
                      </td>

                      {/* Service Details */}

                      <td className="min-w-0 break-words px-3 py-4 lg:px-5">
                        <div className="flex min-w-0 items-center gap-2 lg:gap-3">

                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-300 ring-1 ring-inset ring-sky-400/20 lg:h-9 lg:w-9">
                            <Icon
                              d={ICONS.wrench}
                              className="h-4 w-4"
                            />
                          </span>

                          <div className="min-w-0">
                            <p
                              title={payment.serviceTitle || ""}
                              className="break-words text-xs font-medium text-white lg:text-sm"
                            >
                              {payment.serviceTitle || "—"}
                            </p>

                            <p className="mt-1 break-all text-[9px] text-slate-500 lg:text-[10px]">
                              Booking: {payment.bookingId || "—"}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* Transaction ID */}

                       <td className="min-w-0 px-3 py-4 lg:px-5">
                        <IdChip
                          value={payment.transactionId}
                          tone="violet"
                        />
                      </td>

                      {/* Customer */}

                      {role === "admin" && (
                        <td className="min-w-0 px-3 py-4 lg:px-5">
                          <Person
                            name={payment.customerName}
                            email={payment.customerEmail}
                          />
                        </td>
                      )}

                      {/* Technician */}

                      <td className="min-w-0 px-3 py-4 lg:px-5">
                        <Person
                          name={payment.technicianName}
                          email={payment.technicianEmail}
                        />
                      </td>

                      {/* Amount */}

                      <td className="break-words px-2 py-4 text-right lg:px-4">
                        <p className="text-xs font-semibold tabular-nums text-white lg:text-sm">
                          {payment.amount != null
                            ? `$${Number(payment.amount).toFixed(2)}`
                            : "—"}
                        </p>

                        <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-slate-500 lg:text-[10px]">
                          {payment.currency || "USD"}
                        </p>
                      </td>

                      {/* Status */}

                      <td className="px-2 py-4 lg:px-4">
                        <StatusBadge
                          status={payment.paymentStatus}
                        />
                      </td>

                    </tr>
                  ))}

              </tbody>
            </table>
          </div>

          {/* ---------- Mobile Cards ---------- */}

          <div className="block min-w-0 md:hidden">
  <div className="max-h-[600px] overflow-y-auto overscroll-contain">

            {loading && loadingState}

            {!loading && payments.length === 0 && emptyState}

            {!loading && payments.length > 0 && (
              <ul className="divide-y divide-white/[0.06]">

                {payments.map((payment) => (
                  <li
                    key={payment._id}
                    className="min-w-0 space-y-4 p-3 sm:p-5"
                  >

                    {/* Service and Amount */}

                    <div className="flex min-w-0 items-start justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-2 sm:gap-3">

                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-300 ring-1 ring-inset ring-sky-400/20">
                          <Icon
                            d={ICONS.wrench}
                            className="h-4 w-4"
                          />
                        </span>

                        <div className="min-w-0">
                          <p className="break-words text-sm font-medium text-white">
                            {payment.serviceTitle || "—"}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                            {formatDate(payment.paidAt)}
                          </p>
                        </div>

                      </div>

                      <div className="shrink-0 text-right">
                        <p className="break-all text-sm font-semibold tabular-nums text-white sm:text-base">
                          {payment.amount != null
                            ? `$${Number(payment.amount).toFixed(2)}`
                            : "—"}
                        </p>

                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          {payment.currency || "USD"}
                        </p>
                      </div>

                    </div>

                    {/* Status and IDs */}

                    
{/* Status and IDs */}

<div className="grid grid-cols-1 gap-3">

  {/* Booking ID */}

  <div className="min-w-0 rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.07]">

    <div className="mb-2 flex items-center justify-between">
      <p className="text-xs font-semibold text-slate-200">
        Booking ID
      </p>

      <span className="text-[10px] text-sky-300">
        Service Reference
      </span>
    </div>

    <p className="mb-2 text-[10px] text-slate-500">
      Used to identify your repair booking.
    </p>

    <IdChip
      value={payment.bookingId}
      tone="blue"
    />

  </div>

  {/* Transaction ID */}

  <div className="min-w-0 rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.07]">

    <div className="mb-2 flex items-center justify-between">
      <p className="text-xs font-semibold text-slate-200">
        Transaction ID
      </p>

      <span className="text-[10px] text-violet-300">
        Payment Reference
      </span>
    </div>

    <p className="mb-2 text-[10px] text-slate-500">
      Used to identify your payment transaction.
    </p>

    <IdChip
      value={payment.transactionId}
      tone="violet"
    />

  </div>

  <div className="flex justify-start">
    <StatusBadge status={payment.paymentStatus} />
  </div>

</div>


                    {/* Customer and Technician */}

                    <div className="grid min-w-0 gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.06]">

                      {role === "admin" && (
                        <div className="min-w-0">
                          <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                            Customer
                          </p>

                          <Person
                            name={payment.customerName}
                            email={payment.customerEmail}
                          />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Technician
                        </p>

                        <Person
                          name={payment.technicianName}
                          email={payment.technicianEmail}
                        />
                      </div>

                    </div>

                  </li>
                ))}

              </ul>
            )}

          </div>
          </div>

          {/* ---------- Footer ---------- */}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] px-3 py-4 sm:px-5 lg:px-6">

            <p className="text-[10px] text-slate-500 sm:text-xs">
              Showing{" "}
              <span className="font-semibold text-slate-300">
                {payments.length}
              </span>{" "}
              transaction records
            </p>

            <p className="text-[10px] text-slate-600 sm:text-xs">
              FixMate Payment Management
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}
