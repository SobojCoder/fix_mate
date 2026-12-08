
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wrench,
  Plus,
  Clock,
  DollarSign,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";


import { authClient } from "@/lib/auth/auth-client";

interface IService {
  _id: string;
  title: string;
  category: string;
  basePrice: number;
  estimatedDuration: string;
  technicianEmail: string;
  approvalStatus: "Pending" | "Approved" | "Rejected";
  isAvailable: boolean;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export default function MyServicesPage() {
  const { data: session, isPending } = authClient.useSession();

  const [services, setServices] = useState<IService[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const email = session?.user?.email;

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
      } catch (error) {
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

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-500/10 text-green-400 border-green-500/20";

      case "Rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";

      default:
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }
  };

  // Session loading
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  // No logged-in user
  if (!email) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-400">
          Please sign in to view your services.
        </p>
      </div>
    );
  }

  // API loading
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

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* Total */}
        <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Total Services
            </p>
            <Wrench className="text-blue-400" size={22} />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {services.length}
          </h2>
        </div>

        {/* Approved */}
        <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Approved
            </p>
            <Wrench className="text-green-400" size={22} />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {services.filter(
              (s) => s.approvalStatus === "Approved"
            ).length}
          </h2>
        </div>

        {/* Pending */}
        <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Pending
            </p>
            <Clock className="text-yellow-400" size={22} />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {services.filter(
              (s) => s.approvalStatus === "Pending"
            ).length}
          </h2>
        </div>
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

        {/* Error */}
        {error ? (
          <div className="p-10 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : services.length === 0 ? (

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
              You haven't added any services yet.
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
            <table className="w-full min-w-[850px] text-left">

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
                      <p className="font-semibold text-white">
                        {service.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        ID: {service._id.slice(-8)}
                      </p>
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
                      {service.estimatedDuration}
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
      
      className="grid size-9 place-items-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 transition hover:bg-red-500 hover:text-white"
    >
      <Trash2 size={17} />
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
    </div>
  );
}
