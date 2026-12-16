
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  Save,
  Upload,
  ImagePlus,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";
import {
  fetchEditableService,
  updateService,
} from "@/fetch/services";
import { uploadImage } from "@/fetch/upload";
import type { EditableService } from "@/types/service";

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

export default function EditServicePage() {
  const router = useRouter();

  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  /* States */
  const [service, setService] = useState<EditableService | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Original and new image URLs
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  /* ==============================
      FETCH SERVICE
  ============================== */

  useEffect(() => {
    if (isPending || !user?.email) return;

    let ignore = false;

    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await fetchEditableService(id);

        // Only owner technician can edit
        if (
          data.technicianEmail &&
          data.technicianEmail.toLowerCase() !==
            user.email.toLowerCase()
        ) {
          throw new Error(
            "You can only edit your own services."
          );
        }

        if (!ignore) {
          setService(data);

          // Show existing image
          setImagePreview(data.image || "");

          // No new image uploaded yet
          setUploadedImageUrl("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load the service."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchService();

    return () => {
      ignore = true;
    };
  }, [id, isPending, user?.email]);

  /* ==============================
      UPLOAD IMAGE TO IMGBB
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
      toast.error(
        "Only JPG, PNG and WEBP images are allowed."
      );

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

    try {
      const { ok, data: payload } = await uploadImage(file);

      if (!ok || !payload.url) {
        throw new Error(
          payload.error || "Image upload failed."
        );
      }

      // Store new ImgBB URL
      setUploadedImageUrl(payload.url);
      setImagePreview(payload.url);

      toast.success("Image uploaded successfully!");

    } catch (err) {
      console.error("ImgBB Upload Error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );

    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  /* ==============================
      REMOVE / RESTORE IMAGE
  ============================== */

  const handleRemoveImage = () => {
    // Restore original service image
    setImagePreview(service?.image || "");

    // Clear new uploaded image
    setUploadedImageUrl("");

    toast.success("Original image restored.");
  };

  /* ==============================
      UPDATE SERVICE
  ============================== */

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!service || submitting || uploading) return;

    const fd = new FormData(e.currentTarget);

    const duration = String(
      fd.get("estimatedDuration") ?? ""
    ).trim();

    const basePrice = Number(fd.get("basePrice"));

    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      toast.error("Please enter a valid service price.");
      return;
    }

    // Use new ImgBB image if uploaded,
    // otherwise keep existing image
    const finalImage =
      uploadedImageUrl || service.image || "";

    if (!finalImage) {
      toast.error("Please upload a service image.");
      return;
    }

    const updated = {
      title: String(fd.get("title") ?? "").trim(),

      category: String(fd.get("category") ?? ""),

      description: String(
        fd.get("description") ?? ""
      ).trim(),

      image: finalImage,

      basePrice,

      estimatedDuration: duration,
      duration,

      serviceMode: String(
        fd.get("serviceMode") ?? ""
      ),

      serviceArea: String(
        fd.get("serviceArea") ?? ""
      ).trim(),
    };

    setSubmitting(true);

    try {
      await updateService(id, updated);

      toast.success("Service updated successfully.");

      router.push("/dashboard/technician/services");

    } catch (err) {
      console.error("Update Service Error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update the service. Check your server."
      );

    } finally {
      setSubmitting(false);
    }
  };

  /* ==============================
      SESSION LOADING
  ============================== */

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  /* Not logged in */
  if (!user?.email) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-400">
          Please sign in to edit your services.
        </p>
      </div>
    );
  }

  /* Fetching service */
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />

          <p className="text-slate-400">
            Loading service...
          </p>
        </div>
      </div>
    );
  }

  /* Error / not found */
  if (error || !service) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-3xl border border-white/10 bg-[#0B1020]/85 p-10 text-center">
          <h1 className="text-xl font-bold text-white">
            {error || "Service not found"}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            The service could not be loaded for editing.
          </p>

          <Link
            href="/dashboard/technician/services"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={17} />
            Back to My Services
          </Link>
        </div>
      </div>
    );
  }

  /* ==============================
      MAIN PAGE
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
            Edit Service
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Update the details below and save your changes.
          </p>
        </div>

      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/10 bg-[#0B1020]/85 p-6 shadow-[0_35px_90px_-30px_rgba(37,99,235,0.35)] backdrop-blur-xl sm:p-9"
      >

        <p className="mb-5 text-xs text-slate-500">
          All fields are required.
        </p>

        <div className="grid gap-5 sm:grid-cols-2">

          {/* Title */}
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
              defaultValue={service.title}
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
                defaultValue={service.category || ""}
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
                defaultValue={
                  service.serviceMode || serviceModes[0]
                }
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
              defaultValue={service.basePrice}
              className={fieldBox}
            />

          </div>

          {/* Duration */}
          <div>

            <label
              htmlFor="estimatedDuration"
              className={fieldLabel}
            >
              Estimated Duration
            </label>

            <input
              id="estimatedDuration"
              name="estimatedDuration"
              type="text"
              required
              placeholder="e.g. 2-3 hours, 1 day"
              defaultValue={
                service.duration ||
                service.estimatedDuration ||
                ""
              }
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
              defaultValue={service.serviceArea || ""}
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

                <div className="absolute left-3 top-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
                  {uploadedImageUrl
                    ? "New ImgBB Image"
                    : "Current Image"}
                </div>

                <div className="absolute right-3 top-3 flex gap-2">

                  <label
                    htmlFor="serviceImage"
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Upload size={14} />
                    Change
                  </label>

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
                  >
                    <X size={14} />
                    {uploadedImageUrl ? "Restore" : "Remove"}
                  </button>

                </div>

              </div>

            )}

            {/* Hidden input remains available when preview exists */}
            {imagePreview && (
              <input
                id="serviceImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            )}

            {uploading && (
              <p className="mt-3 text-sm text-[#FFB020]">
                Uploading image to ImgBB...
              </p>
            )}

            {uploadedImageUrl && (
              <p className="mt-3 break-all text-xs text-green-400">
                New image uploaded successfully.
              </p>
            )}

            {!uploadedImageUrl && imagePreview && (
              <p className="mt-3 text-xs text-slate-500">
                Your existing service image will remain unchanged
                unless you upload a new one.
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
              defaultValue={service.description || ""}
              className={`${fieldBox} resize-none`}
            />

          </div>

        </div>

        {/* Owner */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#05070D]/60 px-4 py-3">

          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Owned By
          </p>

          <p className="mt-1 truncate text-sm text-white">
            {user.name ?? "…"}
            {" "}
            <span className="text-slate-400">
              · {user.email}
            </span>
          </p>

        </div>

        {/* Actions */}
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
                : "Save Changes"}
          </button>

        </div>

      </form>
    </div>
  );
}
