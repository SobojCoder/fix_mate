"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  LayoutGrid,
  UserCheck,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type ServiceRow = {
  _id: string;
  title: string;
  category: string;
  basePrice: number;
  technicianName: string;
  approvalStatus: "pending" | "approved" | "rejected";
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  accountType?: string | null;
  role?: string | null;
  createdAt: string | Date;
};

/* Stat card — same shape as the customer overview */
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

const accountTypeStyle = (value: string) => {
  const type = value.toLowerCase();
  if (type === "admin")
    return "border-violet-500/30 bg-violet-500/10 text-violet-400";
  if (type === "technician")
    return "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#60A5FA]";
  return "border-slate-500/30 bg-slate-500/10 text-slate-400";
};

const quickActions = [
  {
    href: "/dashboard/admin/services",
    icon: Wrench,
    title: "Manage Services",
    description: "Approve or reject services submitted by technicians.",
    label: "Review Services",
  },
  {
    href: "/dashboard/admin/technicians",
    icon: UserCheck,
    title: "Accounts",
    description: "View every user and change their account type.",
    label: "Manage Accounts",
  },
  {
    href: "/services",
    icon: LayoutGrid,
    title: "Public Listing",
    description: "See the approved services customers can browse.",
    label: "View Services",
  },
];

export default function AdminOverview() {
  const { data: session, isPending } = authClient.useSession();
  const currentUserId = session?.user.id;

  const [services, setServices] = useState<ServiceRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [userTotal, setUserTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* Load services + users in one pass (admin session required) */
  useEffect(() => {
    if (isPending || !currentUserId) return;

    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");

      /* Both sources are loaded in parallel and applied separately, so one
         failing request still leaves the rest of the overview on screen. */
      const [servicesResult, usersResult] = await Promise.allSettled([
        fetch(`${API_URL}/admin/services?status=all`).then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        }),
        authClient.admin
          .listUsers({
            query: {
              limit: 1000,
              sortBy: "createdAt",
              sortDirection: "desc",
            },
          })
          .then((result) => {
            if (result.error || !result.data) throw new Error();
            return result.data;
          }),
      ]);

      if (ignore) return;

      let failed = false;

      if (servicesResult.status === "fulfilled") {
        const list: ServiceRow[] = servicesResult.value;
        setServices(Array.isArray(list) ? list : []);
      } else {
        failed = true;
      }

      if (usersResult.status === "fulfilled") {
        setUsers(usersResult.value.users as UserRow[]);
        setUserTotal(usersResult.value.total);
      } else {
        failed = true;
      }

      if (failed) setError("Some of your overview data could not be loaded.");

      setLoading(false);
    };

    load();

    return () => {
      ignore = true;
    };
  }, [isPending, currentUserId]);

  /* Not signed in → the layout is already redirecting */
  if (!isPending && !currentUserId) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-slate-400">Please sign in to view your overview.</p>
      </div>
    );
  }

  /* Session or data still loading */
  if (isPending || loading) {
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
  const pendingServices = services.filter(
    (service) => service.approvalStatus === "pending"
  );
  const approvedCount = services.filter(
    (service) => service.approvalStatus === "approved"
  ).length;
  const rejectedCount = services.filter(
    (service) => service.approvalStatus === "rejected"
  ).length;

  const technicianCount = users.filter((user) => {
    const role = (user.role ?? "").toLowerCase();
    const accountType = (user.accountType ?? "").toLowerCase();
    return role === "technician" || accountType === "technician";
  }).length;

  const firstName = session?.user.name?.split(" ")[0] || "Admin";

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
          Here is what is happening across FixMate right now.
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
          title="Total Users"
          value={userTotal}
          icon={<Users size={20} />}
          color="text-[#2563EB]"
        />
        <StatCard
          title="Technicians"
          value={technicianCount}
          icon={<UserCheck size={20} />}
          color="text-violet-400"
        />
        <StatCard
          title="Total Services"
          value={services.length}
          icon={<Wrench size={20} />}
          color="text-[#FFB020]"
        />
        <StatCard
          title="Pending Approval"
          value={pendingServices.length}
          icon={<Clock size={20} />}
          color="text-[#FFB020]"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          icon={<CheckCircle size={20} />}
          color="text-emerald-400"
        />
        <StatCard
          title="Rejected"
          value={rejectedCount}
          icon={<XCircle size={20} />}
          color="text-red-400"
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

      {/* Pending services + newest users */}
      <div className="grid gap-4 xl:grid-cols-2">

        {/* Pending services */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]">
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Pending Services
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Services waiting for your approval.
              </p>
            </div>

            <Link
              href="/dashboard/admin/services"
              className="text-sm font-semibold text-[#2563EB] transition hover:text-[#FFB020]"
            >
              Review All
            </Link>
          </div>

          {pendingServices.length === 0 ? (
            <div className="p-10 text-center">
              <CheckCircle
                className="mx-auto mb-3 text-emerald-400"
                size={40}
              />
              <h3 className="text-lg font-semibold text-white">
                All caught up
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                There are no services waiting for approval.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {pendingServices.slice(0, 5).map((service) => (
                <li
                  key={service._id}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {service.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {service.technicianName} · {service.category}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-semibold text-[#FFB020]">
                      ${service.basePrice}
                    </span>

                    <Link
                      href="/dashboard/admin/services"
                      className="rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 px-3 py-1.5 text-xs font-semibold text-[#60A5FA] transition hover:bg-[#2563EB] hover:text-white"
                    >
                      Review
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Newest users */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]">
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Newest Users
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                The latest accounts that joined FixMate.
              </p>
            </div>

            <Link
              href="/dashboard/admin/technicians"
              className="text-sm font-semibold text-[#2563EB] transition hover:text-[#FFB020]"
            >
              View All
            </Link>
          </div>

          {users.length === 0 ? (
            <div className="p-10 text-center">
              <Users className="mx-auto mb-3 text-slate-500" size={40} />
              <h3 className="text-lg font-semibold text-white">
                No users yet
              </h3>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {users.slice(0, 5).map((user) => (
                <li
                  key={user.id}
                  className="flex items-center gap-3 px-5 py-4"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name || "User"}
                      width={40}
                      height={40}
                      unoptimized
                      className="size-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#2563EB] font-bold text-white">
                      {(user.name || "?").charAt(0).toUpperCase()}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${accountTypeStyle(
                      user.role === "admin" ? "admin" : (user.accountType ?? "")
                    )}`}
                  >
                    {user.role === "admin"
                      ? "Admin"
                      : (user.accountType ?? "Customer")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}
