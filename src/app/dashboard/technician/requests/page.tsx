"use client";

import { useEffect, useState } from "react";
import {
  Search,
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  Wrench,
  ClipboardList,
} from "lucide-react";
import toast from "react-hot-toast";

import ConfirmDialog from "@/components/ConfirmDialog";
import { authClient } from "@/lib/auth/auth-client";
import { fetchTechnicianRequests } from "@/fetch/bookings";
import { getTokenFromClient } from "@/fetch/getTokenFromClient";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface RepairRequest {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianEmail: string;
  phone: string;
  address: string;
  preferredDate: string;
  problem: string;
  status: string;
  createdAt: string;
}

export default function RepairRequests() {
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [rejectTarget, setRejectTarget] = useState<RepairRequest | null>(null);

  // Replace with your logged-in technician email
  const { data: session, isPending } = authClient.useSession();

const technicianEmail = session?.user?.email;

useEffect(() => {
  if (isPending || !technicianEmail) return;

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchTechnicianRequests(technicianEmail);
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  fetchRequests();
}, [technicianEmail, isPending]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      setUpdatingId(id);
      const token  = await getTokenFromClient();
      if(!token){
        throw new Error("No session found");
      }
      const res = await fetch(`${API_URL}/repair-requests/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Status update failed");
      }

      // Update UI without reloading
      setRequests((prev) =>
        prev.map((request) =>
          request._id === id ? { ...request, status: newStatus } : request,
        ),
      );

      toast.success(`Request marked as ${newStatus}.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setUpdatingId(null);
      setRejectTarget(null);
    }
  };

  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      request.customerEmail?.toLowerCase().includes(search.toLowerCase()) ||
      request.serviceTitle?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = filter === "All" || request.status === filter;

    return matchesSearch && matchesStatus;
  });

  const statusStyle = (status: string) => {
    switch (status) {
      case "Requested":
        return "bg-yellow-500/15 text-yellow-400";

      case "Accepted":
        return "bg-blue-500/15 text-blue-400";

      case "In Progress":
        return "bg-purple-500/15 text-purple-400";

      case "Completed":
        return "bg-green-500/15 text-green-400";

      case "Rejected":
        return "bg-red-500/15 text-red-400";

      default:
        return "bg-gray-500/15 text-gray-400";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-gray-400">
        Loading repair requests...
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-20 text-red-400">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-[#05070D] text-white p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Service Requests</h1>

        <p className="text-gray-400 mt-2">
          Manage customers who have booked your services.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {/* Total */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.06]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <p className="text-sm font-medium text-gray-400">Total</p>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">
            {requests.length}
          </h2>
        </div>

        {/* Pending */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-amber-400/40 hover:bg-amber-400/[0.05]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <p className="text-sm font-medium text-gray-400">Pending</p>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-amber-400">
            {requests.filter((r) => r.status === "Requested").length}
          </h2>
        </div>

        {/* Accepted */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-sky-400/40 hover:bg-sky-400/[0.05]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            <p className="text-sm font-medium text-gray-400">Accepted</p>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-sky-400">
            {requests.filter((r) => r.status === "Accepted").length}
          </h2>
        </div>

        {/* In progress */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-violet-400/40 hover:bg-violet-400/[0.05]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
            <p className="text-sm font-medium text-gray-400">In progress</p>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-violet-400">
            {requests.filter((r) => r.status === "In Progress").length}
          </h2>
        </div>

        {/* Completed */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-emerald-400/40 hover:bg-emerald-400/[0.05]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <p className="text-sm font-medium text-gray-400">Completed</p>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-emerald-400">
            {requests.filter((r) => r.status === "Completed").length}
          </h2>
        </div>

        {/* Rejected */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-rose-400/40 hover:bg-rose-400/[0.05]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <p className="text-sm font-medium text-gray-400">Rejected</p>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-rose-400">
            {requests.filter((r) => r.status === "Rejected").length}
          </h2>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />

          <input
            type="text"
            placeholder="Search customer or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B1020] border border-gray-800 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-[#0B1020] border border-gray-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="All">All Requests</option>
          <option value="Requested">Requested</option>
          <option value="Accepted">Accepted</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Request List */}
      {filteredRequests.length === 0 ? (
        <div className="bg-[#0B1020] border border-gray-800 rounded-2xl py-20 text-center">
          <ClipboardList size={45} className="mx-auto text-gray-500 mb-4" />

          <h3 className="text-xl font-semibold">No Repair Requests Found</h3>

          <p className="text-gray-400 mt-2">
            No customers have booked your services yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredRequests.map((request) => (
            <div
              key={request._id}
              className="bg-[#0B1020] border border-gray-800 rounded-2xl p-5 hover:border-blue-500/50 transition"
            >
              {/* Top */}
              <div className="flex justify-between items-start gap-3 mb-5">
                <div>
                  <h3 className="text-lg font-bold">{request.serviceTitle}</h3>

                  <p className="text-sm text-gray-400 mt-1">
                    Booking ID: {request._id}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap ${statusStyle(request.status)}`}
                  >
                    {request.status}
                  </span>

                  <select
                    value={request.status}
                    disabled={updatingId === request._id}
                    onChange={(e) => {
                      const next = e.target.value;

                      // Rejecting a request asks for confirmation first
                      if (next === "Rejected") {
                        setRejectTarget(request);
                        return;
                      }

                      handleStatusChange(request._id, next);
                    }}
                    className="bg-[#05070D] border border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                  >
                    <option value="Requested">Requested</option>
                    <option value="Accepted">Accepted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  {updatingId === request._id && (
                    <span className="text-xs text-blue-400">Updating...</span>
                  )}
                </div>
              </div>

              {/* Customer */}
              <div className="bg-[#05070D] rounded-xl p-4 mb-4">
                <h4 className="font-semibold mb-3">Customer Information</h4>

                <div className="space-y-3 text-sm text-gray-300">
                  <p className="flex items-center gap-2">
                    <Wrench size={16} className="text-blue-400" />
                    {request.customerName || "Customer"}
                  </p>

                  <p className="flex items-center gap-2 break-all">
                    <Mail size={16} className="text-blue-400 shrink-0" />
                    {request.customerEmail}
                  </p>

                  <p className="flex items-center gap-2">
                    <Phone size={16} className="text-blue-400" />
                    {request.phone}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={16} className="text-blue-400 shrink-0" />
                    {request.address}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={16} className="text-blue-400" />
                    {request.preferredDate}
                  </p>
                </div>
              </div>

              {/* Problem */}
              <div>
                <h4 className="font-semibold mb-2">Customer Problem</h4>

                <p className="text-sm text-gray-400 leading-relaxed">
                  {request.problem}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject confirmation */}
      <ConfirmDialog
        open={!!rejectTarget}
        title="Reject this request?"
        message={
          rejectTarget
            ? `${rejectTarget.customerName || "The customer"}'s request for "${rejectTarget.serviceTitle}" will be marked as Rejected. They will be able to book again.`
            : ""
        }
        confirmLabel="Reject request"
        destructive
        loading={updatingId === rejectTarget?._id}
        onConfirm={() =>
          rejectTarget && handleStatusChange(rejectTarget._id, "Rejected")
        }
        onCancel={() => !updatingId && setRejectTarget(null)}
      />
    </div>
  );
}
