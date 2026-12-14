"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 639px)"; // a phone (Tailwind's "sm" starts at 640px)

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// true on a phone-sized screen. On the server it is false.
export function useIsNarrow(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
