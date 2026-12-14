
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Clock,
  MapPin,
  Wrench,
  CheckCircle,
  Home,
} from "lucide-react";

import SaveService from "@/components/services/SaveService";
import BookingForm from "@/components/services/BookingForm";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

async function getService(id: string) {
  try {
    const res = await fetch(`${API_URL}/services/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = await res.json();

    // Only approved and available services
    if (
      data.approvalStatus !== "approved" ||
      data.isAvailable !== true
    ) {
      return null;
    }

    return data;
  } catch (error) {
    console.error("Service fetch error:", error);
    return null;
  }
}

// Fresh service data on every request (params + no-store fetch),
// so the route renders per-request instead of prerendering
export const instant = false;

export default async function ServiceDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const service = await getService(id);

  if (!service) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#05070D] text-white py-12">
      <div className="max-w-7xl mx-auto px-5">

        {/* Service Image */}
        <div className="relative w-full h-[300px] md:h-[480px] rounded-2xl overflow-hidden mb-10">

          <Image
            src={service.image || "/images/repair-hero.jpg"}
            alt={service.title}
            fill
            priority
            className="object-cover"
            unoptimized
          />

          <div className="absolute top-5 left-5 bg-blue-600 px-4 py-2 rounded-full text-sm font-semibold">
            {service.category}
          </div>

          <div className="absolute top-5 right-5 z-10">
            <SaveService service={service} />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">

          {/* Main Information */}
          <div className="lg:col-span-2 space-y-8">

            <div>
              <div className="flex items-center gap-2 text-green-400 mb-3">
                <CheckCircle size={18} />
                <span className="text-sm">
                  Verified Service
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                {service.title}
              </h1>

              <p className="text-gray-400 leading-8">
                {service.description}
              </p>
            </div>

            {/* Service Information */}
            <div className="bg-[#0B1020] border border-gray-800 rounded-2xl p-6">

              <h2 className="text-xl font-bold mb-6">
                Service Information
              </h2>

              <div className="grid sm:grid-cols-2 gap-6">

                <Info
                  icon={<Clock />}
                  label="Estimated Duration"
                  value={service.duration}
                />

                <Info
                  icon={<Home />}
                  label="Service Mode"
                  value={service.serviceMode}
                />

                <Info
                  icon={<MapPin />}
                  label="Service Area"
                  value={service.serviceArea}
                />

                <Info
                  icon={<Wrench />}
                  label="Category"
                  value={service.category}
                />

              </div>
            </div>

            {/* Technician Summary */}
            <div className="bg-[#0B1020] border border-gray-800 rounded-2xl p-6">

              <h2 className="text-xl font-bold mb-6">
                About the Technician
              </h2>

              <div className="flex flex-col sm:flex-row gap-5">

                <div className="relative w-24 h-24 rounded-full overflow-hidden shrink-0 bg-gray-800">
                  <Image
                    src="/images/default-avatar.png"
                    alt={service.technicianName || "Technician"}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>

                <div className="space-y-3">

                  <h3 className="text-xl font-semibold">
                    {service.technicianName}
                  </h3>

                  <p className="text-gray-400 flex items-center gap-2">
                    <MapPin size={16} />
                    {service.serviceArea}
                  </p>

                  <p className="text-gray-400 leading-7">
                    Professional technician providing reliable
                    repair and maintenance services.
                  </p>

                  <p className="text-sm text-gray-500">
                    {service.technicianEmail}
                  </p>

                </div>
              </div>
            </div>

          </div>

          {/* Price Card */}
          <aside>
            <div className="bg-[#0B1020] border border-gray-800 rounded-2xl p-6 sticky top-24">

              <p className="text-gray-400 mb-2">
                Starting Price
              </p>

              <h2 className="text-4xl font-bold text-blue-500 mb-6">
                ${service.basePrice}
              </h2>

              <div className="border-t border-gray-800 pt-5 space-y-4">

                <p className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Duration
                  </span>
                  <span>{service.duration}</span>
                </p>

                <p className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Mode
                  </span>
                  <span>{service.serviceMode}</span>
                </p>

                <p className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    Availability
                  </span>
                  <span className="text-green-400">
                    Available
                  </span>
                </p>

              </div>

                   <BookingForm   
    serviceId={service._id}
    serviceTitle={service.title}
    technicianEmail={service.technicianEmail}
    finalAmount={service.basePrice}
  />

              <p className="text-xs text-gray-500 text-center mt-4">
                Final repair cost may vary depending on the problem.
              </p>

            </div>

       
          </aside>

        </div>
      </div>
    </main>
  );
}

// Reusable Information Component
function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="text-blue-500">{icon}</div>

      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <p className="font-medium mt-1">
          {value || "Not specified"}
        </p>
      </div>
    </div>
  );
}
