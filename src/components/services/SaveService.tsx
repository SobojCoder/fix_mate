
"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";
import { isSaved, toggleSaved } from "@/lib/saved-services";
import type { SavedService } from "@/types/service";

export default function SaveService({ service }: { service: SavedService }) {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  const [saved, setSaved] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(null);

  /* Sync the stored state once the session is known
     (React's "adjust state during render" pattern) */
  if (session && loadedFor !== userId) {
    setLoadedFor(userId);
    setSaved(isSaved(userId, service._id));
  }

  const handleClick = () => {
    if (!session) {
      toast.error("Sign in to save services.");
      return;
    }

    const nowSaved = toggleSaved(userId, service);
    setSaved(nowSaved);
    toast.success(nowSaved ? "Service saved." : "Removed from saved.");
  };

  return (
    <button
      onClick={handleClick}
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
