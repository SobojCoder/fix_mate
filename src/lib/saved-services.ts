/* Saved services — stored in localStorage, one list per user */

export interface SavedService {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  technicianName: string;
  serviceArea: string;
  serviceMode: string;
}

const storageKey = (userId?: string | null) =>
  `fixmate:saved-services:${userId || "guest"}`;

export function getSaved(userId?: string | null): SavedService[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) || "[]");
  } catch {
    return [];
  }
}

export function isSaved(userId: string | null | undefined, serviceId: string) {
  return getSaved(userId).some((s) => s._id === serviceId);
}

/* Add the service if it isn't saved, remove it if it is.
   Returns true when the service is now saved. */
export function toggleSaved(
  userId: string | null | undefined,
  service: SavedService
): boolean {
  const list = getSaved(userId);
  const exists = list.some((s) => s._id === service._id);
  const next = exists
    ? list.filter((s) => s._id !== service._id)
    : [...list, service];

  localStorage.setItem(storageKey(userId), JSON.stringify(next));
  return !exists;
}
