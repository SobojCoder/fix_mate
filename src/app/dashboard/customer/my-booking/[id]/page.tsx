"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  Trash2,
} from "lucide-react";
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

export default function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user?.email;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  /* Fetch this customer's bookings and pick the one that matches the route */
  useEffect(() => {
    if (!email) return;

    fetch(
      `${API_URL}/repair-requests?customerEmail=${encodeURIComponent(email)}`
    )
      .then((res) => res.json())
      .then((data: Booking[]) =>
        setBooking(data.find((b) => b._id === id) ?? null)
      )
      .catch(() => setBooking(null))
      .finally(() => setLoading(false));
  }, [email, id]);

  
const handleDelete = async () => {
  if (!booking || !email) return;

  const confirmDelete = window.confirm(
    "Are you sure you want to delete this booking?"
  );

  if (!confirmDelete) return;

  setDeleting(true);

  try {
    const res = await fetch(
      `${API_URL}/repair-requests/${booking._id}?email=${encodeURIComponent(email)}`,
      {
        method: "DELETE",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Delete failed");
    }

    toast.success("Booking deleted successfully!");

    router.push("/dashboard/customer/my-booking");

  } catch (error) {
    console.log(error);
    toast.error("Failed to delete booking.");
    setDeleting(false);
  }
};


  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-12 text-center">
        <h3 className="text-lg font-semibold text-white">Booking not found</h3>
        <p className="mt-2 text-sm text-slate-400">
          This booking doesn&apos;t exist or was deleted.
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

  const details = [
    {
      icon: <CalendarDays size={16} className="text-[#FFB020]" />,
      label: "Preferred Date",
      value: booking.preferredDate,
    },
    {
      icon: <MapPin size={16} className="text-[#2563EB]" />,
      label: "Service Address",
      value: booking.address,
    },
    {
      icon: <Clock size={16} className="text-slate-500" />,
      label: "Requested On",
      value: new Date(booking.createdAt).toLocaleDateString(),
    },
    {
      icon: <Mail size={16} className="text-violet-400" />,
      label: "Technician",
      value: booking.technicianEmail,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/dashboard/customer/my-booking"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to My Bookings
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {booking.serviceTitle}
          </h1>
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
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {details.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-[#0B1020] p-5"
          >
            <p className="flex items-center gap-2 text-sm text-slate-400">
              {item.icon}
              {item.label}
            </p>
            <p className="mt-2 break-words text-white">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Problem */}
      <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5">
        <p className="text-sm text-slate-400">Problem Description</p>
        <p className="mt-2 whitespace-pre-wrap text-white">
          {booking.problem}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/customer/my-booking"
          className="rounded-xl border border-white/10 bg-[#0B1020] px-5 py-3 text-sm font-semibold text-slate-400 transition hover:text-white"
        >
          Back
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500/60 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Trash2 size={16} />
          {deleting ? "Deleting…" : "Delete Booking"}
        </button>
      </div>
    </div>
  );
}
