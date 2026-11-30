/** True when the visitor has asked the system for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Multiplier for animation durations. */
export const motionScale = (): number => (prefersReducedMotion() ? 0.15 : 1);
