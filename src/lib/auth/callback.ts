/**
 * Helpers for "return to the page you came from" after sign-in.
 *
 * Callback URLs are limited to same-origin paths (starting with a single "/")
 * so they can never be used as an open redirect.
 */

export const DEFAULT_CALLBACK_URL = "/";

export function safeCallbackUrl(
  value: string | null | undefined,
  fallback: string = DEFAULT_CALLBACK_URL
): string {
  if (!value) return fallback;

  // Must be a relative, same-origin path: reject absolute URLs,
  // protocol-relative URLs ("//evil.com"), backslashes ("/\evil.com") and
  // control characters (browsers strip tabs/newlines, so "/\t/evil.com"
  // would otherwise be parsed as "//evil.com").
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\u0000-\u001F\u007F\\]/.test(value)
  ) {
    return fallback;
  }

  // Never send the user back to the auth pages themselves (would loop).
  const path = value.split(/[?#]/, 1)[0];
  if (path === "/sign-in" || path === "/sign-up") {
    return fallback;
  }

  return value;
}

/** Read a sanitized callback from a query string ("" when none/invalid). */
export function readCallbackUrl(search: string): string {
  const params = new URLSearchParams(search);
  return safeCallbackUrl(
    params.get("callbackUrl") || params.get("redirect"),
    ""
  );
}

/** `/sign-in` link that returns the user to `callbackUrl` after login. */
export function signInHref(callbackUrl?: string | null): string {
  const safe = safeCallbackUrl(callbackUrl, "");
  return safe
    ? `/sign-in?callbackUrl=${encodeURIComponent(safe)}`
    : "/sign-in";
}

/** `/sign-up` link that keeps `callbackUrl` for after account creation. */
export function signUpHref(callbackUrl?: string | null): string {
  const safe = safeCallbackUrl(callbackUrl, "");
  return safe
    ? `/sign-up?callbackUrl=${encodeURIComponent(safe)}`
    : "/sign-up";
}
