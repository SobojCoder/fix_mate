"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Wrench, UserRound, Tag } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

interface Service {
  _id: string;
  title: string;
  category: string;
  serviceMode: string;
  basePrice: number;
  technicianName: string;
  image: string;
}

export default function FeaturedServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch(`${API_URL}/featured-services`);

        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }

        const data = await response.json();
        setServices(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#06080F] py-20 md:py-28">
      {/* Grid texture */}
      <div className="feature-grid pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_72%)]" />

      {/* Soft color glows */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-blue-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-amber-500/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="relative mb-14 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-4 py-2 ring-1 ring-inset ring-white/10 backdrop-blur">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white shadow-[0_0_12px] shadow-blue-500/60">
              <Wrench size={11} />
            </span>
            <span className="text-xs font-semibold tracking-[0.18em] text-slate-300">
              OUR SERVICES
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Featured{" "}
            <span className="feature-gradient-text bg-gradient-to-r from-blue-400 to-sky-300 bg-clip-text text-transparent">
              Services
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Find reliable repair professionals for your home
            and electronic devices. Quality service you can trust.
          </p>

          {/* All Services Desktop */}
          <Link
            href="/services"
            className="group/all absolute right-0 top-0 hidden items-center gap-2 rounded-full bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-200 ring-1 ring-inset ring-white/10 backdrop-blur transition hover:bg-blue-600 hover:text-white hover:ring-blue-500 sm:inline-flex"
          >
            All Services
            <ArrowRight
              size={16}
              className="transition-transform group-hover/all:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[430px] animate-pulse rounded-3xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/10"
              >
                <div className="h-52 rounded-2xl bg-white/[0.05]" />
                <div className="mt-5 h-5 w-2/3 rounded-full bg-white/[0.05]" />
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="h-14 rounded-xl bg-white/[0.05]" />
                  <div className="h-14 rounded-xl bg-white/[0.05]" />
                </div>
                <div className="mt-6 h-11 rounded-xl bg-white/[0.05]" />
              </div>
            ))}
          </div>
        ) : services.length > 0 ? (
          /* Services Grid */
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service._id}
                className="group relative flex h-full flex-col rounded-3xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/[0.05] hover:shadow-[0_24px_60px_-15px_rgba(37,99,235,0.35)] hover:ring-blue-400/40"
              >
                {/* Image */}
                <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-[#0E1424]">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="feature-fallback flex h-full items-center justify-center bg-gradient-to-br from-[#111A2E] to-[#0A0F1C]">
                      <Wrench size={40} className="text-slate-600" />
                    </div>
                  )}

                  {/* Image Overlay */}
                  <div className="feature-image-shade absolute inset-0 bg-gradient-to-t from-[#06080F]/70 via-transparent to-transparent" />

                  {/* Category Badge */}
                  <div className="absolute left-3 top-3">
                    <span className="rounded-full bg-[#06080F]/70 px-3 py-1.5 text-xs font-semibold text-blue-300 ring-1 ring-inset ring-white/15 backdrop-blur-md">
                      {service.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                  {/* Title */}
                  <h3 className="line-clamp-1 text-xl font-bold tracking-tight text-white transition-colors group-hover:text-blue-300">
                    {service.title}
                  </h3>

                  {/* Service Information */}
                  <div className="mb-5 mt-4 grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/[0.06]">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/20">
                        <Wrench size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-500">Service Mode</p>
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {service.serviceMode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/[0.06]">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/20">
                        <UserRound size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-500">Technician</p>
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {service.technicianName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Price & Button */}
                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-dashed border-white/10 pt-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/20">
                        <Tag size={18} />
                      </span>
                      <div>
                        <p className="text-[11px] text-slate-500">Starting Price</p>
                        <p className="text-2xl font-extrabold leading-none tracking-tight text-[#FFB020]">
                          ${service.basePrice}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                    >
                      View Details
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white/[0.03] py-16 text-center ring-1 ring-inset ring-white/10">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-slate-500 ring-1 ring-inset ring-white/10">
              <Wrench size={26} />
            </span>
            <h3 className="text-lg font-bold text-white">
              No Featured Services
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              New available services will appear here.
            </p>
          </div>
        )}

        {/* Mobile All Services Button */}
        <div className="mt-10 text-center sm:hidden">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-6 py-3 font-semibold text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-blue-600 hover:text-white"
          >
            Explore All Services
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}