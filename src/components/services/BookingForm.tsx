
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface BookingFormProps {
  serviceId: string;
  serviceTitle: string;
  technicianEmail: string;
  finalAmount: number
}

export default function BookingForm({
  serviceId,
  serviceTitle,
  technicianEmail,
  finalAmount
}: BookingFormProps) {
  const { data: session } = authClient.useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    phone: "",
    address: "",
    preferredDate: "",
    problem: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch(`${API_URL}/repair-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId,
          serviceTitle,
          technicianEmail,
          finalAmount,
          /* So the booking shows up in the customer's My Bookings list */
          customerName: session?.user?.name,
          customerEmail: session?.user?.email,
          ...formData,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage("Booking request submitted successfully!");
      toast.success("Booking request submitted!");

      setFormData({
        phone: "",
        address: "",
        preferredDate: "",
        problem: "",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Book Button */}
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setError("");
          setIsOpen(true);
        }}
        className="w-full bg-blue-600 hover:bg-blue-700 transition rounded-xl py-3 mt-7 font-semibold"
      >
        Book This Service
      </button>

      {/* Booking Modal */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="bg-[#0B1020] border border-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">
                    Book Service
                  </h2>

                  <p className="text-gray-400 text-sm mt-1">
                    {serviceTitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Phone */}
                <div>
                  <label className="block text-sm mb-2">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                    className="w-full bg-[#05070D] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm mb-2">
                    Your Address
                  </label>

                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your address"
                    required
                    className="w-full bg-[#05070D] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Preferred Date */}
                <div>
                  <label className="block text-sm mb-2">
                    Preferred Date
                  </label>

                  <input
                    type="date"
                    name="preferredDate"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.preferredDate}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#05070D] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Problem */}
                <div>
                  <label className="block text-sm mb-2">
                    Describe Your Problem
                  </label>

                  <textarea
                    name="problem"
                    value={formData.problem}
                    onChange={handleChange}
                    placeholder="Describe your device problem..."
                    rows={4}
                    required
                    className="w-full bg-[#05070D] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Success Message */}
                {message && (
                  <p className="text-green-400 text-sm">
                    {message}
                  </p>
                )}

                {/* Error Message */}
                {error && (
                  <p className="text-red-400 text-sm">
                    {error}
                  </p>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl py-3 font-semibold transition"
                >
                  {loading ? "Submitting..." : "Confirm Booking"}
                </button>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
