"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { authClient } from "@/lib/auth/auth-client";
import { checkoutVerify, createCheckoutSession } from "@/lib/action/payment";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface Booking {
  _id: string;
  serviceTitle: string;
  technicianEmail: string;
  customerEmail: string;
  address: string;
  preferredDate: string;
  problem: string;
  status: string;
  paymentStatus?: string;
  finalAmount?: number;
  createdAt?: string;
}

const FILTERS = [
  "All",
  "Requested",
  "Accepted",
  "In Progress",
  "Completed",
  "Rejected",
] as const;

// The happy path a booking moves through
const STEPS = ["Requested", "Accepted", "In Progress", "Completed"];

const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
  Requested: {
    pill: "bg-amber-400/10 text-amber-300 ring-amber-400/20",
    dot: "bg-amber-400",
  },
  Accepted: {
    pill: "bg-sky-400/10 text-sky-300 ring-sky-400/20",
    dot: "bg-sky-400",
  },
  "In Progress": {
    pill: "bg-indigo-400/10 text-indigo-300 ring-indigo-400/20",
    dot: "bg-indigo-400",
  },
  Completed: {
    pill: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20",
    dot: "bg-emerald-400",
  },
  Rejected: {
    pill: "bg-rose-400/10 text-rose-300 ring-rose-400/20",
    dot: "bg-rose-400",
  },
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatMoney(value: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function StatusPill({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Requested;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

function Progress({ status }: { status: string }) {
  if (status === "Rejected") {
    return (
      <p className="rounded-lg bg-rose-400/5 px-3 py-2 text-sm text-rose-300 ring-1 ring-inset ring-rose-400/15">
        The technician couldn&apos;t take this job. You can book another
        technician from Services.
      </p>
    );
  }

  const current = Math.max(STEPS.indexOf(status), 0);

  return (
    <ol className="flex items-center" aria-label="Booking progress">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        const last = index === STEPS.length - 1;

        return (
          <li
            key={step}
            className={`flex items-center ${last ? "" : "flex-1"}`}
            aria-current={active ? "step" : undefined}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                  done
                    ? "bg-blue-500 text-white"
                    : active
                      ? "bg-blue-500/20 text-blue-300 ring-2 ring-blue-500"
                      : "bg-white/5 text-slate-500 ring-1 ring-inset ring-white/10"
                }`}
              >
                {done ? (
                  <svg
                    viewBox="0 0 12 12"
                    className="h-3 w-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2.5 6.5 5 9l4.5-5.5" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`hidden text-xs sm:inline ${
                  active
                    ? "font-medium text-slate-100"
                    : done
                      ? "text-slate-300"
                      : "text-slate-500"
                }`}
              >
                {step}
              </span>
            </div>
            {!last && (
              <span
                className={`mx-3 h-px flex-1 ${
                  done ? "bg-blue-500" : "bg-white/10"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd
        className="mt-1 truncate text-sm text-slate-200"
        title={String(value)}
      >
        {value}
      </dd>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/5 bg-[#0E121C] p-6">
      <div className="flex items-center justify-between">
        <div className="h-5 w-48 rounded bg-white/5" />
        <div className="h-6 w-24 rounded-full bg-white/5" />
      </div>
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="h-8 rounded bg-white/5" />
        <div className="h-8 rounded bg-white/5" />
        <div className="h-8 rounded bg-white/5" />
      </div>
      <div className="mt-6 h-5 rounded bg-white/5" />
    </div>
  );
}

export default function MyBookingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const email = session?.user?.email;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  // Load customer bookings
  useEffect(() => {
    let ignore = false;

    if (isPending || !email) return;

    const getBookings = async () => {
      try {
        const res = await fetch(
          `${API_URL}/repair-requests?customerEmail=${encodeURIComponent(email)}`,
        );

        if (!res.ok) {
          throw new Error("Failed to load bookings");
        }

        const data = await res.json();

        if (!ignore) {
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.log(error);
        if (!ignore) {
          toast.error("Could not load bookings");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    getBookings();

    return () => {
      ignore = true;
    };
  }, [email, isPending]);

  // Close the cancel dialog with Escape
  useEffect(() => {
    if (!cancelTarget) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deletingId) setCancelTarget(null);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelTarget, deletingId]);

  // Cancel booking (called from the confirmation dialog)
  const handleCancel = async () => {
    if (!email || !cancelTarget) return;

    const id = cancelTarget._id;
    setDeletingId(id);

    try {
      const res = await fetch(
        `${API_URL}/repair-requests/${id}?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Could not cancel booking");
      }

      setBookings((previous) =>
        previous.filter((booking) => booking._id !== id),
      );

      setCancelTarget(null);
      toast.success("Booking cancelled");
    } catch (error) {
      console.log(error);
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Payment — ask our own server for a Stripe Checkout Session, then hand
  // the browser over to Stripe. (The Express backend has no
  // /create-checkout-session route, so it must not be called here.)
 const handlePayment = async (booking: Booking) => {
  try {
    setPayingId(booking._id);

    const result = await createCheckoutSession(
      booking._id,
      session!.user.id
    );

    if (result.success && result.url) {
      window.location.assign(result.url);
    } else {
      toast.error(result.message || "Payment failed");
      setPayingId(null);
    }

  } catch (error) {
    console.error(error);
    toast.error("Something went wrong");
    setPayingId(null);
  }
};

  // Counts per filter tab
  const counts = useMemo(() => {
    const map: Record<string, number> = { All: bookings.length };
    for (const booking of bookings) {
      map[booking.status] = (map[booking.status] ?? 0) + 1;
    }
    return map;
  }, [bookings]);

  const filteredBookings =
    filter === "All"
      ? bookings
      : bookings.filter((booking) => booking.status === filter);

  const completed = counts["Completed"] ?? 0;
  const requested = counts["Requested"] ?? 0;
  const paid = bookings.filter(
    (booking) => booking.paymentStatus === "paid",
  ).length;
  const unpaid = bookings.filter(
    (booking) =>
      booking.status === "Completed" && booking.paymentStatus !== "paid",
  ).length;

  const stats = [
    { label: "Total bookings", value: bookings.length },
    { label: "Awaiting technician", value: requested },
    { label: "Completed", value: completed },
    { label: "Paid", value: paid },
  ];

  const isLoading = isPending || (loading && !!email);

  return (
    <div className="min-h-screen bg-[#07090F] px-4 py-10 text-slate-100 md:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              My bookings
            </h1>
            <p className="mt-2 text-slate-400">
              Track your repairs, pay for finished jobs, and manage requests.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex w-fit items-center justify-center rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07090F]"
          >
            Book a repair
          </Link>
        </header>

        {/* Unpaid reminder */}
        {!isLoading && unpaid > 0 && (
          <div className="mt-6 flex items-center gap-3 rounded-xl bg-blue-500/10 px-4 py-3 text-sm text-blue-200 ring-1 ring-inset ring-blue-400/20">
            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-400" />
            {unpaid === 1
              ? "1 completed job is waiting for payment."
              : `${unpaid} completed jobs are waiting for payment.`}
          </div>
        )}

        {/* Stats: one connected strip instead of separate cards */}
        <dl className="mt-8 grid grid-cols-2 divide-white/5 overflow-hidden rounded-2xl border border-white/5 bg-[#0E121C] md:grid-cols-4 md:divide-x">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`p-5 ${
                index < 2 ? "border-b border-white/5 md:border-b-0" : ""
              } ${index % 2 === 0 ? "border-r border-white/5 md:border-r-0" : ""}`}
            >
              <dt className="text-sm text-slate-400">{stat.label}</dt>
              <dd className="mt-2 text-3xl font-semibold tabular-nums">
                {isLoading ? (
                  <span className="inline-block h-8 w-10 animate-pulse rounded bg-white/5" />
                ) : (
                  stat.value
                )}
              </dd>
            </div>
          ))}
        </dl>

        {/* Filters */}
        <div
          className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
          role="tablist"
          aria-label="Filter bookings by status"
        >
          {FILTERS.map((item) => {
            const selected = filter === item;
            return (
              <button
                key={item}
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(item)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  selected
                    ? "bg-slate-100 text-slate-900"
                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-100"
                }`}
              >
                {item}
                <span
                  className={`rounded-full px-1.5 text-xs tabular-nums ${
                    selected
                      ? "bg-slate-900/10 text-slate-700"
                      : "bg-white/5 text-slate-500"
                  }`}
                >
                  {counts[item] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bookings */}
        <div className="mt-6">
          {isLoading ? (
            <div className="space-y-4" aria-busy="true">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : !email ? (
            <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
              <h2 className="text-lg font-semibold">
                Sign in to see your bookings
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-slate-400">
                Your repair requests are linked to your account.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400"
              >
                Sign in
              </Link>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
              <h2 className="text-lg font-semibold">
                {filter === "All"
                  ? "No bookings yet"
                  : `No ${filter.toLowerCase()} bookings`}
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-slate-400">
                {filter === "All"
                  ? "Pick a service and a technician to request your first repair."
                  : "Bookings with this status will show up here."}
              </p>
              <Link
                href="/services"
                className="mt-6 inline-flex rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400"
              >
                Browse services
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredBookings.map((booking) => {
                const needsPayment =
                  booking.status === "Completed" &&
                  booking.paymentStatus !== "paid";
                const isPaid = booking.paymentStatus === "paid";

                return (
                  <li
                    key={booking._id}
                    className={`rounded-2xl border bg-[#0E121C] p-5 transition-colors md:p-6 ${
                      needsPayment
                        ? "border-blue-500/40"
                        : "border-white/5 hover:border-white/10"
                    }`}
                  >
                    {/* Title row */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/5 text-sm font-semibold uppercase text-slate-300 ring-1 ring-inset ring-white/10"
                          aria-hidden="true"
                        >
                          {booking.technicianEmail?.charAt(0) ?? "?"}
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-semibold">
                            {booking.serviceTitle}
                          </h2>
                          <p
                            className="truncate text-sm text-slate-400"
                            title={booking.technicianEmail}
                          >
                            {booking.technicianEmail}
                          </p>
                        </div>
                      </div>
                      <StatusPill status={booking.status} />
                    </div>

                    {/* Details */}
                    <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <Detail
                        label="Preferred date"
                        value={formatDate(booking.preferredDate)}
                      />
                      <Detail label="Address" value={booking.address} />
                      <Detail
                        label="Final amount"
                        value={
                          booking.finalAmount !== undefined ? (
                            <span className="font-semibold text-slate-50">
                              {formatMoney(booking.finalAmount)}
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              Set after the job
                            </span>
                          )
                        }
                      />
                    </dl>

                    {/* Progress */}
                    <div className="mt-6 border-t border-white/5 pt-5">
                      <Progress status={booking.status} />
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                      {booking.status === "Completed" ? (
                        booking.paymentStatus === "paid" ? (
                          <span className="rounded-xl bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300">
                            Paid
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePayment(booking)}
                            disabled={payingId === booking._id}
                            className="rounded-xl bg-blue-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {payingId === booking._id
                              ? "Redirecting…"
                              : booking.finalAmount !== undefined
                                ? `Pay ${formatMoney(booking.finalAmount)}`
                                : "Pay now"}
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => setCancelTarget(booking)}
                          disabled={booking.status === "In Progress"}
                          className="rounded-xl px-4 py-2 text-sm font-medium text-rose-300 ring-1 ring-inset ring-rose-400/20"
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Cancel confirmation dialog */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => !deletingId && setCancelTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0E121C] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="cancel-title" className="text-lg font-semibold">
              Cancel this booking?
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Your request for{" "}
              <span className="text-slate-200">
                {cancelTarget.serviceTitle}
              </span>{" "}
              on {formatDate(cancelTarget.preferredDate)} will be removed. You
              can book again at any time.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setCancelTarget(null)}
                disabled={!!deletingId}
                autoFocus
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/5 disabled:opacity-50"
              >
                Keep booking
              </button>
              <button
                onClick={handleCancel}
                disabled={!!deletingId}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-50"
              >
                {deletingId ? "Cancelling..." : "Cancel booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
