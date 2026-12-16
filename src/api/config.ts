/** Base URL for the Express backend. */
export const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

/** Base URL used where the original code read the env var without a fallback. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
