
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";

type ApprovalStatus = "pending" | "approved" | "rejected";

type IService = {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  duration?: string;
  estimatedDuration?: string;
  serviceMode: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: ApprovalStatus;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

/* Filter options — "pending" is the default so new services are seen first. */
const FILTERS: { value: string; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All Services" },
];

const statusBadge = (status: ApprovalStatus) => {
  if (status === "approved") return "bg-green-500/10 text-green-400";
  if (status === "rejected") return "bg-red-500/10 text-red-400";
  return "bg-yellow-500/10 text-yellow-400";
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<IService[]>([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [updatingStatus, setUpdatingStatus] =
    useState<ApprovalStatus>("pending");

  // Load services for the selected approval status
  useEffect(() => {
    let cancelled = false;

    const loadServices = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `${API_URL}/admin/services?status=${status}`
        );

        if (!res.ok) throw new Error("Failed to load services");

        const data: IService[] = await res.json();

        if (!cancelled) setServices(data);
      } catch {
        if (!cancelled) {
          setError(
            "Could not load services. Is the server running on port 5000?"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [status]);

  // Approve or reject a service
  const handleStatusChange = async (
    id: string,
    newStatus: ApprovalStatus
  ) => {
    if (updatingId) return;

    setUpdatingId(id);
    setUpdatingStatus(newStatus);
    setError("");

    try {
      const res = await fetch(`${API_URL}/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update service");

      setServices((previous) =>
        status === "all"
          ? previous.map((service) =>
              service._id === id
                ? { ...service, approvalStatus: newStatus }
                : service
            )
          : previous.filter((service) => service._id !== id)
      );

      toast.success(
        newStatus === "approved"
          ? "Service approved."
          : "Service rejected."
      );
    } catch {
      setError("Could not update the service. Please try again.");
      toast.error("Could not update the service.");
    } finally {
      setUpdatingId("");
    }
  };

  /* Pending services first, so they are easy to find in the "All" list. */
  const sortedServices = [...services].sort(
    (a, b) =>
      (a.approvalStatus === "pending" ? 0 : 1) -
      (b.approvalStatus === "pending" ? 0 : 1)
  );

  return (
    <div className="p-6 text-white">

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Manage Services</h1>

        <p className="mt-1 text-sm text-gray-400">
          Review and approve or reject services submitted by technicians.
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
          {FILTERS.find((filter) => filter.value === status)?.label} (
          {services.length})
        </h2>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-white outline-none"
        >
          {FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1020]">

        <table className="w-full min-w-[900px] text-left text-sm">

          <thead className="border-b border-white/10 text-gray-400">
            <tr>
              <th className="px-5 py-4">Service</th>
              <th className="px-5 py-4">Technician</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Price</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">

            {loading && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-400">
                  Loading services...
                </td>
              </tr>
            )}

            {!loading && sortedServices.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-400">
                  No services found.
                </td>
              </tr>
            )}

            {!loading &&
              sortedServices.map((service) => {
                const isUpdating = updatingId === service._id;

                return (
                  <tr key={service._id} className="hover:bg-white/[0.03]">

                    {/* Service */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                          <Image
                            src={service.image || "/images/repair-hero.jpg"}
                            alt={service.title}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>

                        <div>
                          <p className="font-medium">{service.title}</p>
                          <p className="text-xs text-gray-500">
                            {service.serviceMode}
                            {service.duration || service.estimatedDuration
                              ? ` · ${service.duration || service.estimatedDuration}`
                              : ""}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* Technician */}
                    <td className="px-5 py-4 text-gray-400">
                      <p className="text-white">{service.technicianName}</p>
                      <p className="text-xs">{service.technicianEmail}</p>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs text-blue-400">
                        {service.category}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-5 py-4 font-semibold text-white">
                      ${service.basePrice}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusBadge(
                          service.approvalStatus
                        )}`}
                      >
                        {service.approvalStatus}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          type="button"
                          disabled={
                            isUpdating || service.approvalStatus === "approved"
                          }
                          onClick={() =>
                            handleStatusChange(service._id, "approved")
                          }
                          className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {isUpdating && updatingStatus === "approved"
                            ? "Saving..."
                            : "Approve"}
                        </button>

                        <button
                          type="button"
                          disabled={
                            isUpdating || service.approvalStatus === "rejected"
                          }
                          onClick={() =>
                            handleStatusChange(service._id, "rejected")
                          }
                          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {isUpdating && updatingStatus === "rejected"
                            ? "Saving..."
                            : "Reject"}
                        </button>

                      </div>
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
