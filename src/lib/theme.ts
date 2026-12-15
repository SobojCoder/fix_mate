"use client";

import { useSyncExternalStore } from "react";

/*
  The theme lives on <html>'s class list:
    classList.contains("dark")  → dark theme (default, set by the layout)
    no "dark" class             → light theme

  The root layout's inline script restores the saved choice before the
  first paint, the navbar and the dashboard header both flip it, and this
  hook keeps every component in sync with whatever is on the document.
*/

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
};

const getSnapshot = () => document.documentElement.classList.contains("dark");

/* The layout always renders <html class="dark">, so SSR matches. */
const getServerSnapshot = () => true;

/** Current theme: true = dark, false = light. */
export const useThemeDark = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

/** Switch the theme and remember the choice for the next visit. */
export const applyTheme = (dark: boolean) => {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    /* storage unavailable — the theme still applies for this visit */
  }
};
