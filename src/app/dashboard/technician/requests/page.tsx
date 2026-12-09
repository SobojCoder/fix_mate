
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

  // Replace with your logged-in technician email
  const technicianEmail = "tech1@gmail.com";

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${API_URL}/repair-requests?technicianEmail=${encodeURIComponent(technicianEmail)}`
        );

        if (!res.ok) {
          throw new Error("Failed to load repair requests");
        }

        const data = await res.json();
        setRequests(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);


const handleStatusChange = async (
  id: string,
  newStatus: string
) => {
  try {
    setUpdatingId(id);

    const res = await fetch(
      `${API_URL}/repair-requests/${id}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Status update failed");
    }

    // Update UI without reloading
    setRequests((prev) =>
      prev.map((request) =>
        request._id === id
          ? { ...request, status: newStatus }
          : request
      )
    );

  } catch (error) {
    alert(
      error instanceof Error
        ? error.message
        : "Something went wrong"
    );
  } finally {
    setUpdatingId(null);
  }
};


  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      request.customerEmail?.toLowerCase().includes(search.toLowerCase()) ||
      request.serviceTitle?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filter === "All" || request.status === filter;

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
    return (
      <div className="text-center py-20 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05070D] text-white p-4 md:p-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">
          Service Requests
        </h1>

        <p className="text-gray-400 mt-2">
          Manage customers who have booked your services.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#0B1020] border border-gray-800 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Total Requests</p>
          <h2 className="text-3xl font-bold mt-2">
            {requests.length}
          </h2>
        </div>

        <div className="bg-[#0B1020] border border-gray-800 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Pending Requests</p>
          <h2 className="text-3xl font-bold mt-2 text-yellow-400">
            {requests.filter((r) => r.status === "Requested").length}
          </h2>
        </div>

        <div className="bg-[#0B1020] border border-gray-800 rounded-xl p-5">
          <p className="text-gray-400 text-sm">Completed Requests</p>
          <h2 className="text-3xl font-bold mt-2 text-green-400">
            {requests.filter((r) => r.status === "Completed").length}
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

          <h3 className="text-xl font-semibold">
            No Repair Requests Found
          </h3>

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
                  <h3 className="text-lg font-bold">
                    {request.serviceTitle}
                  </h3>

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
    onChange={(e) =>
      handleStatusChange(request._id, e.target.value)
    }
    className="bg-[#05070D] border border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
  >
    <option value="Requested">Requested</option>
    <option value="Accepted">Accepted</option>
    <option value="In Progress">In Progress</option>
    <option value="Completed">Completed</option>
    <option value="Rejected">Rejected</option>
  </select>

  {updatingId === request._id && (
    <span className="text-xs text-blue-400">
      Updating...
    </span>
  )}

</div>


              </div>

              {/* Customer */}
              <div className="bg-[#05070D] rounded-xl p-4 mb-4">

                <h4 className="font-semibold mb-3">
                  Customer Information
                </h4>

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
                <h4 className="font-semibold mb-2">
                  Customer Problem
                </h4>

                <p className="text-sm text-gray-400 leading-relaxed">
                  {request.problem}
                </p>
              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}
