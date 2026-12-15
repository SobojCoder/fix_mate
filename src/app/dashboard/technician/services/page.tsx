
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Wrench,
  Plus,
  Clock,
  DollarSign,
  Eye,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";
import ConfirmDialog from "@/components/ConfirmDialog";

interface IService {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  duration?: string;
  estimatedDuration?: string;
  serviceMode: string;
  serviceArea: string;
  technicianEmail: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export default function MyServicesPage() {
  const { data: session, isPending } = authClient.useSession();

  const [services, setServices] = useState<IService[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IService | null>(null);

  const email = session?.user?.email;

  // Fetch Technician Services
  useEffect(() => {
    if (isPending || !email) return;

    let ignore = false;

    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          `${API_URL}/services?technicianEmail=${encodeURIComponent(email)}`
        );

        if (!res.ok) {
          throw new Error("Failed to fetch services");
        }

        const data = await res.json();

        if (!ignore) {
          setServices(data);
        }
      } catch {
        if (!ignore) {
          setError("Could not load your services.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchServices();

    return () => {
      ignore = true;
    };
  }, [email, isPending]);

  // Status Style
  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return "bg-green-500/10 text-green-400 border-green-500/20";

      case "rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";

      default:
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }
  };

  // Delete Service (confirmation happens in the dialog)
  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      setError("");

      const res = await fetch(`${API_URL}/services/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete service");
      }

      setServices((prev) =>
        prev.filter((service) => service._id !== id)
      );

      toast.success("Service deleted.");
    } catch {
      setError("Could not delete service. Please try again.");
      toast.error("Could not delete service.");
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  };

  // Session Loading
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  // Not Logged In
  if (!email) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-400">
          Please sign in to view your services.
        </p>
      </div>
    );
  }

  // Loading Services
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-slate-400">
            Loading your services...
          </p>
        </div>
      </div>
    );
  }

  // Statistics
  const totalServices = services.length;

  const approvedServices = services.filter(
    (service) => service.approvalStatus.toLowerCase() === "approved"
  ).length;

  const pendingServices = services.filter(
    (service) => service.approvalStatus.toLowerCase() === "pending"
  ).length;

  const rejectedServices = services.filter(
    (service) => service.approvalStatus.toLowerCase() === "rejected"
  ).length;

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Services
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage and track all your listed repair services.
          </p>
        </div>

        <Link
          href="/dashboard/technician/services/new"
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add New Service
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* Total */}
        <StatCard
          title="Total Services"
          value={totalServices}
          icon={<Wrench size={22} />}
          color="text-blue-400"
        />

        {/* Approved */}
        <StatCard
          title="Approved"
          value={approvedServices}
          icon={<CheckCircle size={22} />}
          color="text-green-400"
        />

        {/* Pending */}
        <StatCard
          title="Pending"
          value={pendingServices}
          icon={<Clock size={22} />}
          color="text-yellow-400"
        />

        {/* Rejected */}
        <StatCard
          title="Rejected"
          value={rejectedServices}
          icon={<XCircle size={22} />}
          color="text-red-400"
        />

      </div>

      {/* Services Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]">

        <div className="border-b border-white/10 p-5">
          <h2 className="text-lg font-semibold text-white">
            All Services
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Your submitted repair services
          </p>
        </div>

        {services.length === 0 ? (

          /* Empty State */
          <div className="p-12 text-center">
            <Wrench
              className="mx-auto mb-4 text-slate-500"
              size={40}
            />

            <h3 className="text-lg font-semibold text-white">
              No services found
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              You haven&apos;t added any services yet.
            </p>

            <Link
              href="/dashboard/technician/services/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Add Your First Service
            </Link>
          </div>

        ) : (

          /* Table */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">

              <thead className="border-b border-white/10 bg-white/[0.03]">
                <tr className="text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Approval</th>
                  <th className="px-6 py-4">Availability</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">

                {services.map((service) => (

                  <tr
                    key={service._id}
                    className="transition hover:bg-white/[0.03]"
                  >

                    {/* Service */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">

                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                          <Image
                            src={
                              service.image ||
                              "/images/repair-hero.jpg"
                            }
                            alt={service.title}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>

                        <div>
                          <p className="font-semibold text-white">
                            {service.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            ID: {service._id.slice(-8)}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-6 py-5">
                      <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs text-blue-400">
                        {service.category}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1 font-semibold text-white">
                        <DollarSign
                          size={15}
                          className="text-[#FFB020]"
                        />
                        {service.basePrice}
                      </div>
                    </td>

                    {/* Duration */}
                    <td className="px-6 py-5 text-sm text-slate-300">
                      {service.duration || service.estimatedDuration || "—"}
                    </td>

                    {/* Approval */}
                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                          service.approvalStatus
                        )}`}
                      >
                        {service.approvalStatus}
                      </span>
                    </td>

                    {/* Availability */}
                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          service.isAvailable
                            ? "bg-green-500/10 text-green-400"
                            : "bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {service.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">

                        {/* View */}
                        <Link
                          href={`/services/${service._id}`}
                          title="View Service"
                          className="grid size-9 place-items-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400 transition hover:bg-blue-500 hover:text-white"
                        >
                          <Eye size={17} />
                        </Link>

                        {/* Edit */}
                        <Link
                          href={`/dashboard/technician/services/edit/${service._id}`}
                          title="Edit Service"
                          className="grid size-9 place-items-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-400 transition hover:bg-amber-500 hover:text-white"
                        >
                          <Pencil size={17} />
                        </Link>

                        {/* Delete */}
                        <button
                          type="button"
                          title="Delete Service"
                          disabled={deletingId === service._id}
                          onClick={() => setDeleteTarget(service)}
                          className="grid size-9 place-items-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === service._id ? (
                            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this service?"
        message={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently removed from your services. This can't be undone.`
            : ""
        }
        confirmLabel="Delete"
        destructive
        loading={deletingId === deleteTarget?._id}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget._id)}
        onCancel={() => !deletingId && setDeleteTarget(null)}
      />
    </div>
  );
}

// Reusable Statistics Card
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
    <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {title}
        </p>

        <span className={color}>
          {icon}
        </span>
      </div>

      <h2 className="mt-3 text-3xl font-bold text-white">
        {value}
      </h2>
    </div>
  );
}
