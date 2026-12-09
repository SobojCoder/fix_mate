"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  Clock,
  Heart,
  LayoutGrid,
  Search,
  Wrench,
} from "lucide-react";

import { authClient } from "@/lib/auth/auth-client";
import { getSaved } from "@/lib/saved-services";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

interface Booking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  preferredDate: string;
  status: string;
  createdAt: string;
}

/* Themed status badges — same scale as the my-booking page */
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

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5 transition hover:border-white/20">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <span className={color}>{icon}</span>
      </div>
      <h2 className="mt-3 text-3xl font-bold text-white">{value}</h2>
    </div>
  );
}

const quickActions = [
  {
    href: "/services",
    icon: Search,
    title: "Browse Services",
    description: "Find trusted technicians for your repairs.",
    label: "Explore Services",
  },
  {
    href: "/dashboard/customer/my-booking",
    icon: ClipboardList,
    title: "My Bookings",
    description: "Track and manage your repair requests.",
    label: "View Bookings",
  },
  {
    href: "/dashboard/customer/saved",
    icon: Heart,
    title: "Saved Services",
    description: "Revisit the services you bookmarked.",
    label: "View Saved",
  },
];

export default function CustomerOverview() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const email = user?.email;
  const userId = user?.id;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* Load this customer's bookings (and saved count) in one pass */
  useEffect(() => {
    if (isPending || !email) return;

    let ignore = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        /* Saved list lives in localStorage */
        setSavedCount(getSaved(userId).length);

        const res = await fetch(
          `${API_URL}/repair-requests?customerEmail=${encodeURIComponent(email)}`
        );

        if (!res.ok) throw new Error();

        const data = await res.json();

        if (!ignore) setBookings(Array.isArray(data) ? data : []);
      } catch {
        if (!ignore) setError("Could not load your overview.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, [email, userId, isPending]);

  /* Session still resolving */
  if (isPending || (!email && loading)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  if (!email) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-slate-400">Please sign in to view your overview.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
          <p className="text-slate-400">Loading your overview...</p>
        </div>
      </div>
    );
  }

  /* Statistics */
  const totalBookings = bookings.length;
  const requested = bookings.filter(
    (b) => b.status?.toLowerCase() === "requested"
  ).length;
  const inProgress = bookings.filter(
    (b) => b.status === "In Progress"
  ).length;
  const completed = bookings.filter(
    (b) => b.status === "Completed"
  ).length;

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const firstName = user?.name?.split(" ")[0] || "Customer";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#FFB020]/40 px-4 py-2 text-sm text-[#FFB020]">
          <LayoutGrid size={15} />
          Overview
        </span>

        <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
          Welcome back, <span className="text-[#FFB020]">{firstName}</span>
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Here is what is happening with your bookings and saved services.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard
          title="Total Bookings"
          value={totalBookings}
          icon={<CalendarDays size={20} />}
          color="text-[#2563EB]"
        />
        <StatCard
          title="Requested"
          value={requested}
          icon={<Clock size={20} />}
          color="text-[#FFB020]"
        />
        <StatCard
          title="In Progress"
          value={inProgress}
          icon={<ClipboardList size={20} />}
          color="text-violet-400"
        />
        <StatCard
          title="Completed"
          value={completed}
          icon={<BadgeCheck size={20} />}
          color="text-emerald-400"
        />
        <StatCard
          title="Saved Services"
          value={savedCount}
          icon={<Heart size={20} />}
          color="text-[#FFB020]"
        />
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.href}
              href={action.href}
              className="group rounded-2xl border border-white/10 bg-[#0B1020] p-5 transition hover:border-[#2563EB]/60 hover:shadow-[0_0_24px_rgba(37,99,235,0.15)]"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-[#2563EB]/15 text-[#2563EB]">
                <Icon size={20} />
              </span>

              <h3 className="mt-4 font-bold text-white">{action.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-400">
                {action.description}
              </p>

              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFB020]">
                {action.label}
                <ArrowRight
                  size={15}
                  className="transition group-hover:translate-x-1"
                />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Recent bookings */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Bookings
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your latest repair requests.
            </p>
          </div>

          <Link
            href="/dashboard/customer/my-booking"
            className="text-sm font-semibold text-[#2563EB] transition hover:text-[#FFB020]"
          >
            View All
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="p-12 text-center">
            <Wrench className="mx-auto mb-4 text-slate-500" size={40} />

            <h3 className="text-lg font-semibold text-white">
              No bookings yet
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Book a service and it will show up here.
            </p>

            <Link
              href="/services"
              className="mt-5 inline-block rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-white/10 bg-white/[0.03]">
                <tr className="text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Preferred Date</th>
                  <th className="px-6 py-4">Booked On</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {recentBookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="transition hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4 font-semibold text-white">
                      {booking.serviceTitle}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {booking.preferredDate}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
