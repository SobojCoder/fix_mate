
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  Save,
  Upload,
  X,
  ImagePlus,
} from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";

/* Service categories */
const categories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const;

/* Service modes */
const serviceModes = ["Home Visit", "Shop Drop-off"] as const;

/* Input styling */
const fieldBox =
  "w-full rounded-2xl border border-white/10 bg-[#05070D]/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.25)]";

const fieldLabel =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export default function NewServicePage() {
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const user = session?.user;

  /* States */
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  /* ==============================
      IMAGE UPLOAD TO IMGBB
  ============================== */

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Validate image type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");

      e.target.value = "";
      return;
    }

    // Maximum 5MB
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB.");

      e.target.value = "";
      return;
    }

    setUploading(true);
    setUploadedImageUrl("");
    setImagePreview("");

    try {
      const body = new FormData();

      body.append("image", file);

      // Send image to Next.js API
      const res = await fetch("/api/upload", {
        method: "POST",
        body,
      });

      const payload = await res.json();

      if (!res.ok || !payload.url) {
        throw new Error(
          payload.error || "Image upload failed."
        );
      }

      // Store ImgBB URL
      setUploadedImageUrl(payload.url);
      setImagePreview(payload.url);

      toast.success("Image uploaded successfully!");

    } catch (error) {
      console.error("Image Upload Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Image upload failed."
      );

    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  /* ==============================
      REMOVE IMAGE
  ============================== */

  const handleRemoveImage = () => {
    setImagePreview("");
    setUploadedImageUrl("");
  };

  /* ==============================
      SUBMIT SERVICE
  ============================== */

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please sign in first.");
      return;
    }

    if (submitting || uploading) return;

    // Check image upload
    if (!uploadedImageUrl) {
      toast.error("Please upload a service image first.");
      return;
    }

    const fd = new FormData(e.currentTarget);

    const basePrice = Number(fd.get("basePrice"));

    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      toast.error("Please enter a valid service price.");
      return;
    }

    const service = {
      title: String(fd.get("title") ?? "").trim(),

      category: String(fd.get("category") ?? ""),

      description: String(
        fd.get("description") ?? ""
      ).trim(),

      // ImgBB image URL
      image: uploadedImageUrl,

      basePrice,

      estimatedDuration: String(
        fd.get("estimatedDuration") ?? ""
      ).trim(),

      serviceMode: String(
        fd.get("serviceMode") ?? ""
      ),

      serviceArea: String(
        fd.get("serviceArea") ?? ""
      ).trim(),

      // Technician information
      technicianName: user.name,
      technicianEmail: user.email,

      // Default values
      approvalStatus: "pending",
      isAvailable: true,

      createdAt: new Date().toISOString(),
    };

    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(service),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);

        throw new Error(
          errorData?.message || "Could not save the service."
        );
      }

      toast.success("Service submitted for approval.");

      router.push("/dashboard/technician/services");

    } catch (error) {
      console.error("Service Submit Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save the service. Check your server."
      );

    } finally {
      setSubmitting(false);
    }
  };

  /* ==============================
      PAGE UI
  ============================== */

  return (
    <div className="mx-auto max-w-3xl">

      {/* Header */}
      <div className="mb-6 flex items-start gap-3">

        <Link
          href="/dashboard/technician/services"
          aria-label="Back to services"
          className="mt-1 grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 text-slate-300 transition hover:border-[#FFB020]/50 hover:text-[#FFB020]"
        >
          <ArrowLeft size={17} />
        </Link>

        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Add New Service
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Fill in the details below — it goes live once an admin approves it.
          </p>
        </div>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/10 bg-[#0B1020]/85 p-6 shadow-[0_35px_90px_-30px_rgba(37,99,235,0.35)] backdrop-blur-xl sm:p-9"
      >

        <p className="mb-5 text-xs text-slate-500">
          All fields are required.
        </p>

        <div className="grid gap-5 sm:grid-cols-2">

          {/* Service Title */}
          <div className="sm:col-span-2">

            <label htmlFor="title" className={fieldLabel}>
              Service Title
            </label>

            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder="e.g. iPhone Screen Replacement"
              className={fieldBox}
            />

          </div>

          {/* Category */}
          <div>

            <label htmlFor="category" className={fieldLabel}>
              Category
            </label>

            <div className="relative">

              <select
                id="category"
                name="category"
                required
                defaultValue=""
                className={`${fieldBox} appearance-none pr-10`}
              >
                <option value="" disabled>
                  Select category
                </option>

                {categories.map((category) => (
                  <option
                    key={category}
                    value={category}
                    className="bg-[#05070D] text-white"
                  >
                    {category}
                  </option>
                ))}

              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

            </div>

          </div>

          {/* Service Mode */}
          <div>

            <label htmlFor="serviceMode" className={fieldLabel}>
              Service Mode
            </label>

            <div className="relative">

              <select
                id="serviceMode"
                name="serviceMode"
                required
                defaultValue={serviceModes[0]}
                className={`${fieldBox} appearance-none pr-10`}
              >
                {serviceModes.map((mode) => (
                  <option
                    key={mode}
                    value={mode}
                    className="bg-[#05070D] text-white"
                  >
                    {mode}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

            </div>

          </div>

          {/* Base Price */}
          <div>

            <label htmlFor="basePrice" className={fieldLabel}>
              Starting Price (USD)
            </label>

            <input
              id="basePrice"
              name="basePrice"
              type="number"
              min="0.01"
              step="0.01"
              required
              placeholder="e.g. 25"
              className={fieldBox}
            />

          </div>

          {/* Estimated Duration */}
          <div>

            <label htmlFor="estimatedDuration" className={fieldLabel}>
              Estimated Duration
            </label>

            <input
              id="estimatedDuration"
              name="estimatedDuration"
              type="text"
              required
              placeholder="e.g. 2-3 hours, 1 day"
              className={fieldBox}
            />

          </div>

          {/* Service Area */}
          <div className="sm:col-span-2">

            <label htmlFor="serviceArea" className={fieldLabel}>
              Service Area
            </label>

            <input
              id="serviceArea"
              name="serviceArea"
              type="text"
              required
              placeholder="e.g. Dhanmondi, Dhaka"
              className={fieldBox}
            />

          </div>

          {/* ==============================
                IMGBB IMAGE UPLOAD
          ============================== */}

          <div className="sm:col-span-2">

            <label className={fieldLabel}>
              Service Banner Image
            </label>

            {!imagePreview ? (

              <label
                htmlFor="serviceImage"
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-[#05070D]/70 px-6 py-10 text-center transition hover:border-[#2563EB] ${
                  uploading
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer"
                }`}
              >

                <div className="mb-4 grid size-14 place-items-center rounded-full bg-[#2563EB]/15 text-[#2563EB]">
                  {uploading ? (
                    <Upload size={25} className="animate-bounce" />
                  ) : (
                    <ImagePlus size={25} />
                  )}
                </div>

                <p className="text-sm font-semibold text-white">
                  {uploading
                    ? "Uploading Image..."
                    : "Click to upload service image"}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  PNG, JPG or WEBP • Maximum 5MB
                </p>

                <input
                  id="serviceImage"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />

              </label>

            ) : (

              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#05070D]">

                <Image
                  src={imagePreview}
                  alt="Service banner preview"
                  width={900}
                  height={450}
                  unoptimized
                  className="h-56 w-full object-cover"
                />

                <div className="absolute left-3 top-3 rounded-lg bg-green-500/90 px-3 py-1.5 text-xs font-semibold text-white">
                  Uploaded to ImgBB
                </div>

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
                >
                  <X size={14} />
                  Remove
                </button>

              </div>

            )}

            {uploading && (
              <p className="mt-3 text-sm text-[#FFB020]">
                Please wait. Uploading image to ImgBB...
              </p>
            )}

            {uploadedImageUrl && (
              <p className="mt-3 break-all text-xs text-green-400">
                Image uploaded successfully.
              </p>
            )}

          </div>

          {/* Description */}
          <div className="sm:col-span-2">

            <label htmlFor="description" className={fieldLabel}>
              Description
            </label>

            <textarea
              id="description"
              name="description"
              rows={4}
              required
              placeholder="What the service includes"
              className={`${fieldBox} resize-none`}
            />

          </div>

        </div>

        {/* Technician Information */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#05070D]/60 px-4 py-3">

          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Owned By
          </p>

          <p className="mt-1 truncate text-sm text-white">
            {user?.name ?? "Loading..."}
            {" "}
            <span className="text-slate-400">
              · {user?.email}
            </span>
          </p>

        </div>

        {/* Submit Buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">

          <Link
            href="/dashboard/technician/services"
            className="rounded-2xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-slate-300 transition hover:border-white/30 hover:text-white"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFB020] to-[#F59E0B] px-7 py-3.5 text-sm font-bold text-[#05070D] transition hover:from-[#2563EB] hover:to-[#1D4ED8] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >

            <Save size={16} />

            {submitting
              ? "Saving..."
              : uploading
                ? "Uploading Image..."
                : "Submit for Approval"}

          </button>

        </div>

      </form>
    </div>
  );
}
