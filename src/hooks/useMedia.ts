import { useSyncExternalStore } from "react";

/** Subscribes to a media query. Always false while rendering on the server. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Wide enough for both side panels to sit beside the room. */
export const useDesktop = (): boolean => useMedia("(min-width: 1024px)");
