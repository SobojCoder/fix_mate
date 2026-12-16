
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";
import { createRepairRequest } from "@/fetch/bookings";
import type { BookingFormProps } from "@/types/booking";

export default function BookingForm({
  serviceId,
  serviceTitle,
  technicianEmail,
  finalAmount,
}: BookingFormProps) {
  const { data: session, isPending } = authClient.useSession();

  // Only customer can book services
  const isCustomer = session?.user?.accountType ==="Customer";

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

    // Prevent non-customers from submitting bookings
    if (!isCustomer) {
      toast.error("Only customers can book services.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await createRepairRequest({
        serviceId,
        serviceTitle,
        technicianEmail,
        finalAmount,
        customerName: session?.user?.name,
        customerEmail: session?.user?.email,
        ...formData,
      });

      setMessage("Booking request submitted successfully!");
      toast.success("Booking request submitted!");

      setFormData({
        phone: "",
        address: "",
        preferredDate: "",
        problem: "",
      });

      // Close modal after successful booking
      setIsOpen(false);

    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Something went wrong";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Book Button */}
      <button
        type="button"
        disabled={isPending || !isCustomer}
        onClick={() => {
          if (!isCustomer) return;

          setMessage("");
          setError("");
          setIsOpen(true);
        }}
        className={`w-full transition rounded-xl py-3 mt-7 font-semibold ${
          isPending || !isCustomer
            ? "bg-gray-700 text-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 text-white"
        }`}
      >
        {isPending
          ? "Checking Account..."
          : !session
            ? "Login to Book"
            : !isCustomer
              ? "Customer Only"
              : "Book This Service"}
      </button>

      {/* Access Restriction Message */}
      {!isPending && !isCustomer && (
        <p className="text-yellow-500 text-xs text-center mt-3">
          Only customers can book this service.
        </p>
      )}

      {/* Booking Modal - Customer Only */}
      {isOpen &&
        isCustomer &&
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

              {/* Booking Form */}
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
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl py-3 font-semibold transition"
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
