
import Link from "next/link";
import { Wrench } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#05070D] flex items-center justify-center px-5 text-white">
      <div className="text-center">
        <Wrench className="mx-auto text-blue-500 mb-5" size={55} />

        <h1 className="text-4xl font-bold mb-3">
          Service Not Found
        </h1>

        <p className="text-gray-400 mb-7">
          This service is unavailable or has not been approved yet.
        </p>

        <Link
          href="/services"
          className="bg-blue-600 px-6 py-3 rounded-xl hover:bg-blue-700"
        >
          Browse Services
        </Link>
      </div>
    </div>
  );
}
