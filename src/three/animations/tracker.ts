import type gsap from "gsap";

/**
 * Scene animations in flight. Demo mode pauses and resumes these together,
 * without touching animation elsewhere on the page.
 */
const active = new Set<gsap.core.Animation>();

export function track<T extends gsap.core.Animation>(animation: T): T {
  active.add(animation);
  animation.then(() => active.delete(animation));
  return animation;
}

export function pauseTracked(): void {
  active.forEach((animation) => animation.pause());
}

export function resumeTracked(): void {
  active.forEach((animation) => animation.resume());
}

export function killTracked(): void {
  active.forEach((animation) => animation.kill());
  active.clear();
}
