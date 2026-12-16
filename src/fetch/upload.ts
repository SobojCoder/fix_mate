import type { UploadResult } from "@/types/upload";

/* Upload an image through the Next.js /api/upload route */
export async function uploadImage(file: File): Promise<{
  ok: boolean;
  data: UploadResult;
}> {
  const body = new FormData();
  body.append("image", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body,
  });

  const data: UploadResult = await res.json();

  return { ok: res.ok, data };
}
