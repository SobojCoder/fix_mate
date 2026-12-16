import { getUsers, updateUserRole } from "@/api/admin-users";

export async function GET(req: Request) {
  return getUsers(req);
}

export async function PATCH(req: Request) {
  return updateUserRole(req);
}
