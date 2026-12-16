import { uploadHandler } from "@/api/upload";

export async function POST(req: Request) {
  return uploadHandler(req);
}
