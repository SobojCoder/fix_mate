/**
 * Better Auth JWT helpers for backend requests.
 *
 * The jwt plugin issues a short-lived JWT at GET /api/auth/token. The token is
 * cached in memory until shortly before its `exp` so parallel/duplicate calls
 * don't hit the endpoint every time.
 */

let cached: { token: string; expiresAt: number } | null = null;
let inflight: Promise<string | null> | null = null;

const readExpiry = (token: string): number => {
  try {
    const part = token.split(".")[1];
    if (!part) return 0;

    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded));

    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

const requestToken = async (): Promise<string | null> => {
  try {
    const res = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json()) as { token?: string };
    const token = data?.token ?? null;
    if (!token) return null;

    const expiresAt = readExpiry(token);
    cached = {
      token,
      expiresAt: expiresAt ? expiresAt - 60_000 : Date.now() + 60_000,
    };

    return token;
  } catch {
    return null;
  }
};

export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.token;
  }

  if (!inflight) {
    inflight = requestToken().finally(() => {
      inflight = null;
    });
  }

  return inflight;
}

/** `Authorization` header for the Express backend (empty when signed out). */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
