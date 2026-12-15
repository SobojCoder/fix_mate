
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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

  if (loading) {
    return (
      <section className="py-16 text-center">
        <p>Loading featured services...</p>
      </section>
    );
  }

  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-4">

        {/* Section Header */}
        <div className="mb-10 text-center">
          <p className="mb-2 font-semibold text-blue-600">
            OUR SERVICES
          </p>

          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Featured Services
          </h2>

          <p className="mt-3 text-slate-600">
            Explore our latest available repair services.
          </p>
        </div>

        {/* Services Grid */}
        {services.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {services.map((service) => (
              <div
                key={service._id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Image */}
                <div className="relative h-52 w-full bg-slate-100">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-400">
                      No Image Available
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">

                  <h3 className="mb-3 line-clamp-1 text-xl font-bold text-slate-900">
                    {service.title}
                  </h3>

                  <div className="mb-4 space-y-2 text-sm text-slate-600">
                    <p>
                      <span className="font-semibold">Category:</span>{" "}
                      {service.category}
                    </p>

                    <p>
                      <span className="font-semibold">Service Mode:</span>{" "}
                      {service.serviceMode}
                    </p>

                    <p>
                      <span className="font-semibold">Technician:</span>{" "}
                      {service.technicianName}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <p className="mb-4 text-lg font-bold text-blue-600">
                      Starting at ${service.basePrice}
                    </p>

                    <Link
                      href={`/services/${service._id}`}
                      className="block w-full rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
                    >
                      View Details
                    </Link>
                  </div>

                </div>
              </div>
            ))}

          </div>
        ) : (
          <p className="py-10 text-center text-slate-500">
            No featured services available right now.
          </p>
        )}

      </div>
    </section>
  );
}
