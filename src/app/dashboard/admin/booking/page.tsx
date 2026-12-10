"use client";

import { useEffect, useState } from "react";

type Booking = {
  _id: string;
  serviceTitle: string;
  customerName?: string;
  customerEmail?: string;
  technicianEmail?: string;
  technicianName?: string | null;
  preferredDate?: string;
  status?: string;
  paymentStatus?: string;
  amount?: number | null;
  createdAt?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

/* Status filter — "all" shows every booking on the platform */
const STATUS_OPTIONS = [
  "all",
  "Requested",
  "Accepted",
  "In Progress",
  "Completed",
  "Rejected",
];

const statusStyle = (status: string) => {
  switch (status) {
    case "Accepted":
      return "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#60A5FA]";
    case "In Progress":
      return "border-violet-500/30 bg-violet-500/10 text-violet-400";
    case "Completed":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    case "Rejected":
      return "border-red-500/30 bg-red-500/10 text-red-400";
    default:
      return "border-[#FFB020]/30 bg-[#FFB020]/10 text-[#FFB020]";
  }
};

const paymentStyle = (payment: string) =>
  payment === "paid"
    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    : "border-slate-500/30 bg-slate-500/10 text-slate-400";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load bookings for the selected status
  useEffect(() => {
    let cancelled = false;

    const loadBookings = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `${API_URL}/admin/bookings?status=${encodeURIComponent(status)}`
        );

        if (!res.ok) throw new Error("Failed to load bookings");

        const data: Booking[] = await res.json();

        if (!cancelled) setBookings(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) {
          setError(
            "Could not load bookings. Is the server running on port 5000?"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, [status]);

  /* Booking date falls back to the day it was created */
  const bookingDate = (booking: Booking) =>
    booking.preferredDate ||
    (booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : "—");

  return (
    <div className="p-6 text-white">

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Bookings</h1>

        <p className="mt-1 text-sm text-gray-400">
          Every booking made on the platform, read only.
        </p>
      </div>

      {/* Error */}
      {error && (
        <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Filter */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-semibold">
          {status === "all" ? "All Bookings" : status} ({bookings.length})
        </h2>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-white outline-none"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === "all" ? "All Statuses" : option}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1020]">

        <table className="w-full min-w-[1000px] text-left text-sm">

          <thead className="border-b border-white/10 text-gray-400">
            <tr>
              <th className="px-5 py-4">Service</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Technician</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Payment</th>
              <th className="px-5 py-4">Amount</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">

            {loading && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400">
                  Loading bookings...
                </td>
              </tr>
            )}

            {!loading && bookings.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400">
                  No bookings found.
                </td>
              </tr>
            )}

            {!loading &&
              bookings.map((booking) => {
                const payment = booking.paymentStatus || "unpaid";

                return (
                  <tr key={booking._id} className="hover:bg-white/[0.03]">

                    {/* Service */}
                    <td className="px-5 py-4 font-medium text-white">
                      {booking.serviceTitle}
                    </td>

                    {/* Customer */}
                    <td className="px-5 py-4 text-gray-400">
                      <p className="text-white">
                        {booking.customerName || "—"}
                      </p>
                      <p className="text-xs">{booking.customerEmail}</p>
                    </td>

                    {/* Technician */}
                    <td className="px-5 py-4 text-gray-400">
                      <p className="text-white">
                        {booking.technicianName || "—"}
                      </p>
                      <p className="text-xs">{booking.technicianEmail}</p>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-gray-400">
                      {bookingDate(booking)}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          booking.status || "Requested"
                        )}`}
                      >
                        {booking.status || "Requested"}
                      </span>
                    </td>

                    {/* Payment status */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${paymentStyle(
                          payment
                        )}`}
                      >
                        {payment}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4 font-semibold text-white">
                      {booking.amount != null ? `$${booking.amount}` : "—"}
                    </td>

                  </tr>
                );
              })}

          </tbody>
        </table>
      </div>

    </div>
  );
}
