"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle,
  ClipboardList,
  Clock,
  LayoutGrid,
  PlusCircle,
  Wrench,
  ArrowRight,
} from "lucide-react";

import { authClient } from "@/lib/auth/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

interface RepairRequest {
  _id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  preferredDate: string;
  status: string;
  createdAt: string;
}

interface Service {
  _id: string;
  title: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
}

/* Themed status badges — amber/blue for the two primary states,
   semantic colors for the rest (same scale as the requests page) */
const statusStyle = (status: string) => {
  switch (status) {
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
    href: "/dashboard/technician/requests",
    icon: ClipboardList,
    title: "Job Requests",
    description: "View and manage customer repair requests.",
    label: "View Requests",
  },
  {
    href: "/dashboard/technician/services",
    icon: Wrench,
    title: "My Services",
    description: "Manage your listed services and availability.",
    label: "Manage Services",
  },
  {
    href: "/dashboard/technician/services/new",
    icon: PlusCircle,
    title: "Add Service",
    description: "Publish a new repair service for customers.",
    label: "Add Service",
  },
];

export default function TechnicianOverview() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const email = user?.email;

  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* Load both data sets for the logged-in technician in one pass */
  useEffect(() => {
    if (isPending || !email) return;

    let ignore = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const [reqRes, svcRes] = await Promise.all([
          fetch(
            `${API_URL}/repair-requests?technicianEmail=${encodeURIComponent(email)}`
          ),
          fetch(
            `${API_URL}/services?technicianEmail=${encodeURIComponent(email)}`
          ),
        ]);

        if (!reqRes.ok || !svcRes.ok) throw new Error();

        const [reqData, svcData] = await Promise.all([
          reqRes.json(),
          svcRes.json(),
        ]);

        if (!ignore) {
          setRequests(reqData);
          setServices(svcData);
        }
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
  }, [email, isPending]);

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
  const totalServices = services.length;
  const approvedServices = services.filter(
    (s) => s.approvalStatus?.toLowerCase() === "approved"
  ).length;
  const pendingServices = services.filter(
    (s) => s.approvalStatus?.toLowerCase() === "pending"
  ).length;

  const totalRequests = requests.length;
  const newRequests = requests.filter((r) => r.status === "Requested").length;
  const completedRequests = requests.filter(
    (r) => r.status === "Completed"
  ).length;

  const recentRequests = [...requests]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const firstName = user?.name?.split(" ")[0] || "Technician";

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
          Here is what is happening with your services and job requests.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="My Services"
          value={totalServices}
          icon={<Wrench size={20} />}
          color="text-[#2563EB]"
        />
        <StatCard
          title="Approved"
          value={approvedServices}
          icon={<CheckCircle size={20} />}
          color="text-emerald-400"
        />
        <StatCard
          title="Awaiting Approval"
          value={pendingServices}
          icon={<Clock size={20} />}
          color="text-[#FFB020]"
        />
        <StatCard
          title="Job Requests"
          value={totalRequests}
          icon={<CalendarClock size={20} />}
          color="text-sky-400"
        />
        <StatCard
          title="New Requests"
          value={newRequests}
          icon={<ClipboardList size={20} />}
          color="text-[#FFB020]"
        />
        <StatCard
          title="Completed"
          value={completedRequests}
          icon={<BadgeCheck size={20} />}
          color="text-emerald-400"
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

      {/* Recent requests */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Requests
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              The latest jobs customers have booked with you.
            </p>
          </div>

          <Link
            href="/dashboard/technician/requests"
            className="text-sm font-semibold text-[#2563EB] transition hover:text-[#FFB020]"
          >
            View All
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList
              className="mx-auto mb-4 text-slate-500"
              size={40}
            />

            <h3 className="text-lg font-semibold text-white">
              No requests yet
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Customers&apos; booking requests will show up here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-white/10 bg-white/[0.03]">
                <tr className="text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Preferred Date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {recentRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4 font-semibold text-white">
                      {request.serviceTitle}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {request.customerName || request.customerEmail}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {request.preferredDate}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          request.status
                        )}`}
                      >
                        {request.status}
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
