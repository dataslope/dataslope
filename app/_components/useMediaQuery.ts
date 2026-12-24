"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Whether a media query matches, kept current as the viewport changes.
 *  `false` while rendering on the server, where there is no viewport. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
