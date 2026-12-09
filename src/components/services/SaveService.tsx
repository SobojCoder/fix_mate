
"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";

export default function SaveService({ serviceId }: { serviceId: string }) {
  const [saved, setSaved] = useState(false);

  return (
    <button
      onClick={() => setSaved(!saved)}
      aria-label={saved ? "Remove saved service" : "Save service"}
      title={saved ? "Remove from saved" : "Save service"}
      className="p-3 rounded-full bg-[#0B1020] border border-gray-700 hover:border-blue-500 transition"
    >
      <Bookmark
        size={22}
        className={
          saved
            ? "text-blue-500 fill-blue-500"
            : "text-white"
        }
      />
    </button>
  );
}
