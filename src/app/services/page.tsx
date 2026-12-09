
import Image from "next/image";
import Link from "next/link";

import SaveService from "@/components/services/SaveService";

interface IService {
  _id: string;
  title: string;
  category: string;
  image: string;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
  basePrice: number;
  technicianName: string;
  estimatedDuration: string;
}

interface ServicesResponse {
  success: boolean;
  data: IService[];
}

interface ServicesPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    mode?: string;
    sort?: string;
  }>;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

// Fresh filtered results on every request (searchParams + no-store fetch),
// so the route renders per-request instead of prerendering
export const instant = false;

export default async function ServicesPage({
  searchParams,
}: ServicesPageProps) {
  const params = await searchParams;

  const search = params.search || "";
  const category = params.category || "";
  const mode = params.mode || "";
  const sort = params.sort || "newest";

  // Send filters to Express. MongoDB handles filtering and sorting.
  const query = new URLSearchParams();

  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (mode) query.set("mode", mode);
  if (sort) query.set("sort", sort);

  let serviceList: IService[] = [];
  let hasError = false;

  try {
    const response = await fetch(
      `${API_URL}/services?${query.toString()}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch services");
    }

    const result: ServicesResponse = await response.json();
    serviceList = result.data || [];
  } catch (error) {
    console.error("Services page error:", error);
    hasError = true;
  }

  return (
    <main className="min-h-screen bg-[#05070D] px-4 py-12 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 font-semibold uppercase tracking-[3px] text-blue-400">
            FixMate Services
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Find the Right Repair Service
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-400">
            Browse trusted technicians and book reliable repair services
            for your devices and home appliances.
          </p>
        </div>

        {/* Search and Filters */}
        <form
          action="/services"
          method="GET"
          className="mb-10 grid gap-4 rounded-2xl border border-white/10 bg-[#0B1020] p-4 md:grid-cols-2 lg:grid-cols-4"
        >
          {/* Search */}
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Search title or category..."
            className="w-full rounded-xl border border-white/10 bg-[#05070D] px-4 py-3 text-white outline-none focus:border-blue-500"
          />

          {/* Category */}
          <select
            name="category"
            defaultValue={category}
            className="rounded-xl border border-white/10 bg-[#05070D] px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="">All Categories</option>
            <option value="Smartphone">Smartphone</option>
            <option value="Laptop & PC">Laptop & PC</option>
            <option value="AC">AC</option>
            <option value="Refrigerator">Refrigerator</option>
            <option value="TV">TV</option>
            <option value="Washing Machine">Washing Machine</option>
            <option value="Electrical">Electrical</option>
          </select>

          {/* Service Mode */}
          <select
            name="mode"
            defaultValue={mode}
            className="rounded-xl border border-white/10 bg-[#05070D] px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="">All Service Modes</option>
            <option value="Home Visit">Home Visit</option>
            <option value="Shop Drop-off">Shop Drop-off</option>
          </select>

          {/* Sort */}
          <select
            name="sort"
            defaultValue={sort}
            className="rounded-xl border border-white/10 bg-[#05070D] px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          {/* Buttons */}
          <div className="flex gap-3 md:col-span-2 lg:col-span-4">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-700"
            >
              Apply Filters
            </button>

            <Link
              href="/services"
              className="rounded-xl border border-white/15 px-6 py-3 font-semibold transition hover:bg-white/10"
            >
              Clear Filters
            </Link>
          </div>
        </form>

        {/* Results Heading */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Available Services
          </h2>

          <p className="text-sm text-gray-400">
            {serviceList.length} services found
          </p>
        </div>

        {/* Error State */}
        {hasError ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 py-16 text-center">
            <h3 className="text-xl font-semibold text-red-400">
              Unable to load services
            </h3>
            <p className="mt-2 text-gray-400">
              Please check your connection and try again.
            </p>
          </div>
        ) : serviceList.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-white/10 bg-[#0B1020] px-5 py-20 text-center">
            <div className="mb-4 text-5xl">🔧</div>

            <h3 className="text-2xl font-bold">
              No Services Found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-gray-400">
              We couldn&apos;t find any services matching your search.
              Try changing your category or filters.
            </p>

            <Link
              href="/services"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
            >
              Browse All Services
            </Link>
          </div>
        ) : (
          /* Services Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {serviceList.map((service) => (
              <div
                key={service._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020] transition duration-300 hover:-translate-y-1 hover:border-blue-500/50"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden bg-[#111827]">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt={service.title}
                      width={200}
                      height={200}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-500">
                      No Image Available
                    </div>
                  )}

                  {/* Save (bookmark) toggle */}
                  <div className="absolute right-3 top-3 z-10">
                    <SaveService service={service} />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                      {service.category}
                    </span>

                    <span className="text-xs text-gray-400">
                      {service.serviceMode}
                    </span>
                  </div>

                  <h3 className="mb-4 line-clamp-2 text-lg font-bold">
                    {service.title}
                  </h3>

                  <div className="space-y-3 text-sm text-gray-400">
                    <p>
                      <span className="text-gray-500">Area:</span>{" "}
                      {service.serviceArea}
                    </p>

                    <p>
                      <span className="text-gray-500">Technician:</span>{" "}
                      {service.technicianName}
                    </p>

                    <p>
                      <span className="text-gray-500">Duration:</span>{" "}
                      {service.estimatedDuration}
                    </p>
                  </div>

                  <div className="my-5 border-t border-white/10" />

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500">
                        Starting Price
                      </p>
                      <p className="text-xl font-bold text-amber-400">
                        ${service.basePrice}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-blue-700"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
