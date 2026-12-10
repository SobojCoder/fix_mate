"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock, MapPin, Trash2, Wrench } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

interface Booking {
  _id: string;
  serviceTitle: string;
  technicianEmail: string;
  address: string;
  preferredDate: string;
  problem: string;
  status: string;
  createdAt: string;
}

const filters = [
  "All",
  "Requested",
  "Accepted",
  "In Progress",
  "Completed",
  "Rejected",
];

const badges: Record<string, string> = {
  Requested: "border-[#FFB020]/30 bg-[#FFB020]/10 text-[#FFB020]",
  Accepted: "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#60A5FA]",
  "In Progress": "border-violet-500/30 bg-violet-500/10 text-violet-400",
  Completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  Rejected: "border-red-500/30 bg-red-500/10 text-red-400",
};

/* Status badge — also handles a lowercase first letter from the API */
const badge = (status: string) =>
  badges[status] ??
  badges[status.charAt(0).toUpperCase() + status.slice(1)] ??
  "border-slate-500/30 bg-slate-500/10 text-slate-400";

export default function MyBookingsPage() {
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user?.email;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  /* Fetch this customer's bookings once we know their email */
  useEffect(() => {
    if (!email) return;

    fetch(
      `${API_URL}/repair-requests?customerEmail=${encodeURIComponent(email)}`
    )
      .then((res) => res.json())
      .then((data: Booking[]) => setBookings(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [email]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this booking? This cannot be undone.")) return;

    setDeletingId(id);
    try {
      const res = await fetch(`${API_URL}/repair-requests/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();

      setBookings((prev) => prev.filter((b) => b._id !== id));
      toast.success("Booking deleted.");
    } catch {
      toast.error("Could not delete the booking.");
    } finally {
      setDeletingId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  const shown =
    filter === "All" ? bookings : bookings.filter((b) => b.status === filter);
  const count = (s: string) => bookings.filter((b) => b.status === s).length;

  const stats = [
    { label: "Total Bookings", value: bookings.length },
    { label: "Requested", value: count("requested") + count("Requested") },
    { label: "In Progress", value: count("In Progress") },
    { label: "Completed", value: count("Completed") },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          My Bookings
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Track and manage your repair requests.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-[#0B1020] p-5"
          >
            <p className="text-sm text-slate-400">{item.label}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{item.value}</h2>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-xl px-4 py-2 text-sm transition ${
              filter === status
                ? "bg-[#2563EB] text-white"
                : "border border-white/10 bg-[#0B1020] text-slate-400 hover:text-white"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Booking cards */}
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-12 text-center">
          <Wrench className="mx-auto mb-4 text-slate-500" size={40} />
          <h3 className="text-lg font-semibold text-white">No bookings found</h3>
          <p className="mt-2 text-sm text-slate-400">
            You haven&apos;t booked any services yet.
          </p>
          <Link
            href="/services"
            className="mt-5 inline-block rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
          >
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((booking) => (
            <div
              key={booking._id}
              className="rounded-2xl border border-white/10 bg-[#0B1020] p-5 transition hover:border-[#2563EB]/40"
            >
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-white">
                      {booking.serviceTitle}
                    </h3>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${badge(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <p className="mt-2 truncate text-xs text-slate-500">
                    Booking ID: {booking._id}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} className="text-[#FFB020]" />
                      {booking.preferredDate}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin size={16} className="text-[#2563EB]" />
                      {booking.address}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock size={16} className="text-slate-500" />
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-400">
                    Technician: {booking.technicianEmail}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Problem: {booking.problem}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                  <Link
                    href={`/dashboard/customer/my-booking/${booking._id}`}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
                  >
                    Details
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(booking._id)}
                    disabled={deletingId === booking._id}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500/60 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 size={16} />
                    {deletingId === booking._id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
