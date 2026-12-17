"use client";

import { useSyncExternalStore } from "react";

import { readCallbackUrl } from "./callback";

const subscribe = () => () => {};

const getServerSnapshot = () => "";

/**
 * Read the sanitized `callbackUrl` / `redirect` query param on the client.
 * Returns "" during SSR/first hydration render, then the real value.
 */
export function useCallbackUrl(): string {
  return useSyncExternalStore(
    subscribe,
    () => readCallbackUrl(window.location.search),
    getServerSnapshot
  );
}
