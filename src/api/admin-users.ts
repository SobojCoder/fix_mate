import { NextResponse } from "next/server";

import { auth } from "@/lib/auth/auth";

/* Roles an admin may assign from the admin dashboard (Better Auth admin plugin). */
const ASSIGNABLE_ROLES = ["technician", "admin"] as const;

const fail = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status });

/** Signed-in session for this request, or null when there isn't one. */
const getSession = (req: Request) => auth.api.getSession({ headers: req.headers });

/** Admin check shared by both handlers — the plugin also enforces it server side. */
const requireAdmin = async (req: Request) => {
  const session = await getSession(req);
  if (!session) return { session: null, error: fail("You must be signed in.", 401) };
  if (session.user.role !== "admin") {
    return { session: null, error: fail("Admin access required.", 403) };
  }
  return { session, error: null };
};

/**
 * GET /api/admin/users — every registered user (admin only).
 * Backed by the Better Auth admin plugin's `listUsers` endpoint.
 */
export async function getUsers(req: Request) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  try {
    const users = await auth.api.listUsers({
      query: {
        sortBy: "createdAt",
        sortDirection: "desc",
      },
      headers: req.headers,
    });
    return NextResponse.json(users);
  } catch {
    return fail("Could not list users.", 500);
  }
}

/**
 * PATCH /api/admin/users — change a user's role (technician | admin).
 * Backed by the Better Auth admin plugin's `setRole` endpoint.
 *
 * The admin cannot change their own role.
 */
export async function updateUserRole(req: Request) {
  const { session, error } = await requireAdmin(req);
  if (error) return error;

  let body: { userId?: unknown; role?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request body.", 400);
  }

  const { userId, role } = body;

  if (typeof userId !== "string" || !userId) {
    return fail("A user id is required.", 400);
  }

  const nextRole = ASSIGNABLE_ROLES.find((candidate) => candidate === role);
  if (!nextRole) {
    return fail(`Role must be one of: ${ASSIGNABLE_ROLES.join(", ")}.`, 400);
  }

  /* The admin cannot change their own role. */
  if (userId === session.user.id) {
    return fail("You can't change your own role.", 400);
  }

  try {
    const user = await auth.api.setRole({
      body: { userId, role: nextRole },
      headers: req.headers,
    });
    return NextResponse.json(user);
  } catch {
    return fail("Could not update the role.", 500);
  }
}
