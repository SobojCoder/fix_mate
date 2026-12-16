"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";
import { getSaved, toggleSaved } from "@/lib/saved-services";
import type { SavedService } from "@/types/service";

export default function SavedServicesPage() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;

  /* Read this user's saved list from localStorage */
  const [saved, setSaved] = useState<SavedService[]>(() => getSaved(userId));
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(userId);

  /* Re-read when the session (and so the user id) becomes known */
  if (loadedFor !== userId) {
    setLoadedFor(userId);
    setSaved(getSaved(userId));
  }

  const handleRemove = (service: SavedService) => {
    try {
      toggleSaved(userId, service);
      setSaved((prev) => prev.filter((s) => s._id !== service._id));
      toast.success("Removed from saved.");
    } catch {
      toast.error("Could not update your saved list.");
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Saved Services
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Services you bookmarked for later.
        </p>
      </div>

      {/* Saved cards */}
      {saved.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0B1020] p-12 text-center">
          <Heart className="mx-auto mb-4 text-slate-500" size={40} />

          <h3 className="text-lg font-semibold text-white">
            No saved services
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Tap the bookmark on any service to save it here.
          </p>

          <Link
            href="/services"
            className="mt-5 inline-block rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
          >
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1020]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Technician</th>
                <th className="px-5 py-4">Area</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {saved.map((service) => (
                <tr
                  key={service._id}
                  className="border-b border-white/5 transition last:border-b-0 hover:bg-white/5"
                >
                  {/* Service */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-gray-800">
                        <Image
                          src={service.image || "/images/repair-hero.jpg"}
                          alt={service.title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <span className="font-medium text-white">
                        {service.title}
                      </span>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-5 py-4">
                    <span className="rounded-full border border-[#2563EB]/30 bg-[#2563EB]/10 px-3 py-1 text-xs font-semibold text-[#60A5FA]">
                      {service.category}
                    </span>
                  </td>

                  {/* Technician */}
                  <td className="px-5 py-4 text-slate-400">
                    {service.technicianName}
                  </td>

                  {/* Area */}
                  <td className="px-5 py-4 text-slate-400">
                    <span className="flex items-center gap-2">
                      <MapPin size={14} className="text-[#2563EB]" />
                      {service.serviceArea}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="px-5 py-4 font-semibold text-[#FFB020]">
                    ${service.basePrice}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/services/${service._id}`}
                        className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
                      >
                        View
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleRemove(service)}
                        aria-label="Remove saved service"
                        className="grid size-8 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 transition hover:border-red-500/60"
                      >
                        <Trash2 size={15} />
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
  );
}
