"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, Save } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";

/* Option lists straight from the service schema */
const categories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const;

const serviceModes = ["Home Visit", "Shop Drop-off"] as const;

const fieldBox =
  "w-full rounded-2xl border border-white/10 bg-[#05070D]/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.25)]";

const fieldLabel =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

interface IService {
  _id: string;
  title: string;
  category: string;
  description?: string;
  image: string;
  basePrice: number;
  duration?: string;
  estimatedDuration?: string;
  serviceMode: string;
  serviceArea: string;
  technicianEmail: string;
}

export default function EditServicePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [service, setService] = useState<IService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (isPending || !user?.email) return;

    let ignore = false;

    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE}/services/${id}`);

        if (!res.ok) {
          throw new Error("Service not found");
        }

        const data: IService = await res.json();

        // Only the owner technician can edit this service
        if (
          data.technicianEmail &&
          data.technicianEmail.toLowerCase() !== user.email.toLowerCase()
        ) {
          throw new Error("You can only edit your own services.");
        }

        if (!ignore) {
          setService(data);
          setImagePreview(data.image || "");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error && err.message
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!service || submitting) return;

    const fd = new FormData(e.currentTarget);
    const duration = String(fd.get("estimatedDuration") ?? "");

    const updated = {
      title: String(fd.get("title") ?? ""),
      category: String(fd.get("category") ?? ""),
      description: String(fd.get("description") ?? ""),
      image: String(fd.get("image") ?? ""),
      basePrice: Number(fd.get("basePrice") ?? 0),
      /* My Services/detail pages read `duration`, the public list reads
         `estimatedDuration` — keep both in sync. */
      estimatedDuration: duration,
      duration,
      serviceMode: String(fd.get("serviceMode") ?? ""),
      serviceArea: String(fd.get("serviceArea") ?? ""),
    };

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });

      if (!res.ok) throw new Error();

      toast.success("Service updated successfully.");
      router.push("/dashboard/technician/services");
    } catch {
      toast.error(
        "Could not update the service. Is the server running on port 5000?"
      );
    } finally {
      setSubmitting(false);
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

  // Not logged in
  if (!user?.email) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-400">
          Please sign in to edit your services.
        </p>
      </div>
    );
  }

  // Fetching service
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-slate-400">Loading service...</p>
        </div>
      </div>
    );
  }

  // Error / not found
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

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/10 bg-[#0B1020]/85 p-6 shadow-[0_35px_90px_-30px_rgba(37,99,235,0.35)] backdrop-blur-xl sm:p-9"
      >
        <p className="mb-5 text-xs text-slate-500">All fields are required.</p>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Title */}
          <div className="sm:col-span-2">
            <label htmlFor="title" className={fieldLabel}>
              Service title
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
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-[#05070D] text-white">
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Service mode */}
          <div>
            <label htmlFor="serviceMode" className={fieldLabel}>
              Service mode
            </label>
            <div className="relative">
              <select
                id="serviceMode"
                name="serviceMode"
                required
                defaultValue={service.serviceMode || serviceModes[0]}
                className={`${fieldBox} appearance-none pr-10`}
              >
                {serviceModes.map((m) => (
                  <option key={m} value={m} className="bg-[#05070D] text-white">
                    {m}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Base price */}
          <div>
            <label htmlFor="basePrice" className={fieldLabel}>
              Starting price (USD)
            </label>
            <input
              id="basePrice"
              name="basePrice"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="e.g. 25"
              defaultValue={service.basePrice}
              className={fieldBox}
            />
          </div>

          {/* Estimated duration */}
          <div>
            <label htmlFor="estimatedDuration" className={fieldLabel}>
              Estimated duration
            </label>
            <input
              id="estimatedDuration"
              name="estimatedDuration"
              type="text"
              required
              placeholder="e.g. 2-3 hours, 1 day"
              defaultValue={service.duration || service.estimatedDuration || ""}
              className={fieldBox}
            />
          </div>

          {/* Service area */}
          <div className="sm:col-span-2">
            <label htmlFor="serviceArea" className={fieldLabel}>
              Service area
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

          {/* Banner URL (ImgBB) with live preview */}
          <div className="sm:col-span-2">
            <label htmlFor="image" className={fieldLabel}>
              Banner image URL (ImgBB)
            </label>
            <input
              id="image"
              name="image"
              type="url"
              required
              placeholder="https://i.ibb.com/..."
              defaultValue={service.image || ""}
              className={fieldBox}
              onChange={(e) => setImagePreview(e.target.value)}
            />
            <div className="relative mt-3 h-32 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#05070D]/60">
              {imagePreview.startsWith("http") ? (
                <Image
                  src={imagePreview}
                  alt="Banner preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="grid h-full place-items-center text-xs text-slate-600">
                  Banner preview appears here
                </span>
              )}
            </div>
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

        {/* Owner — unchanged */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#05070D]/60 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Owned by
          </p>
          <p className="mt-1 truncate text-sm text-white">
            {user.name ?? "…"}{" "}
            <span className="text-slate-400">· {user.email}</span>
          </p>
        </div>

        {/* Actions */}
        <div className="mt-7 flex items-center justify-end gap-3">
          <Link
            href="/dashboard/technician/services"
            className="rounded-2xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-slate-300 transition hover:border-white/30 hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFB020] to-[#F59E0B] px-7 py-3.5 text-sm font-bold text-[#05070D] transition hover:from-[#2563EB] hover:to-[#1D4ED8] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />
            {submitting ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
