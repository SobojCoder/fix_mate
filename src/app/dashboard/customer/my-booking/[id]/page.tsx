"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Clock,
  MapPin,
  Phone,
  User,
  Wrench,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

interface Booking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  technicianEmail: string;
  customerName?: string;
  customerEmail?: string;
  phone: string;
  address: string;
  preferredDate: string;
  problem: string;
  status: string;
  createdAt: string;
}

/* Themed status badges — same style as the bookings list */
const statusStyle = (status: string) => {
  switch (status) {
    case "requested":
    case "Requested":
      return "border-[#FFB020]/30 bg-[#FFB020]/10 text-[#FFB020]";
    case "Accepted":
      return "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#60A5FA]";
    case "In Progress":
      return "border-violet-500/30 bg-violet-500/10 text-violet-400";
    case "Completed":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    case "Rejected":
      return "border-red-500/30 bg-red-500/10 text-red-400";
    default:
      return "border-slate-500/30 bg-slate-500/10 text-slate-400";
  }
};

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#05070D]/60 p-4">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <span className="text-[#2563EB]">{icon}</span>
        {label}
      </p>
      <p className="mt-2 text-sm text-white">{value}</p>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="size-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
    </div>
  );
}

/* useParams reads URL data that only exists at runtime for a dynamic route,
   so the page body renders behind a Suspense boundary. */
export default function BookingDetailsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BookingDetails />
    </Suspense>
  );
}

function BookingDetails() {
  const { id } = useParams<{ id: string }>();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* Fetch the single booking by id */
  useEffect(() => {
    let ignore = false;

    fetch(`${API_URL}/repair-requests/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Booking) => {
        if (!ignore) setBooking(data);
      })
      .catch(() => {
        if (!ignore) setError("Could not load this booking.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return <Loading />;
  }

  if (error || !booking) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-12 text-center">
        <ClipboardList className="mx-auto mb-4 text-slate-500" size={40} />

        <h3 className="text-lg font-semibold text-white">
          Booking not found
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          {error || "This booking may have been deleted."}
        </p>

        <Link
          href="/dashboard/customer/my-booking"
          className="mt-5 inline-block rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          Back to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href="/dashboard/customer/my-booking"
          aria-label="Back to bookings"
          className="mt-1 grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 text-slate-300 transition hover:border-[#FFB020]/50 hover:text-[#FFB020]"
        >
          <ArrowLeft size={17} />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {booking.serviceTitle}
            </h1>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                booking.status
              )}`}
            >
              {booking.status}
            </span>
          </div>

          <p className="mt-2 truncate text-xs text-slate-500">
            Booking ID: {booking._id}
          </p>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail
          icon={<CalendarDays size={14} />}
          label="Preferred Date"
          value={booking.preferredDate}
        />
        <Detail
          icon={<Clock size={14} />}
          label="Booked On"
          value={new Date(booking.createdAt).toLocaleDateString()}
        />
        <Detail
          icon={<Phone size={14} />}
          label="Phone"
          value={booking.phone || "—"}
        />
        <Detail
          icon={<MapPin size={14} />}
          label="Address"
          value={booking.address}
        />
        <Detail
          icon={<User size={14} />}
          label="Customer"
          value={booking.customerName || booking.customerEmail || "—"}
        />
        <Detail
          icon={<Wrench size={14} />}
          label="Technician"
          value={booking.technicianEmail}
        />
      </div>

      {/* Problem */}
      <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Problem Description
        </p>
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">
          {booking.problem}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/services/${booking.serviceId}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          View Service
        </Link>

        <Link
          href="/dashboard/customer/my-booking"
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/30 hover:text-white"
        >
          Back to Bookings
        </Link>
      </div>
    </div>
  );
}
