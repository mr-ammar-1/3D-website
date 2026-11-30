import gsap from "gsap";
import { rig } from "../scene/live";
import { motionScale, prefersReducedMotion } from "../utils/motion";
import { track } from "./tracker";

let sequence: gsap.core.Timeline | null = null;

/** Starts or stops the whole system as one choreographed timeline. */
export function runPower(on: boolean): void {
  sequence?.kill();
  const s = motionScale();
  const p = rig.power;
  const timeline = gsap.timeline({ defaults: { overwrite: "auto" } });

  if (on) {
    timeline
      // Button, then a stutter on the case lighting as the rails come up.
      .to(p, { led: 1, duration: 0.15 * s }, 0)
      .to(p, { pc: 0.5, duration: 0.06 * s }, 0.18 * s)
      .to(p, { pc: 0.05, duration: 0.09 * s }, 0.26 * s)
      .to(p, { pc: 0.8, duration: 0.06 * s }, 0.42 * s)
      .to(p, { pc: 0.15, duration: 0.12 * s }, 0.5 * s)
      .to(p, { pc: 1, duration: 0.8 * s, ease: "power2.out" }, 0.68 * s)
      .to(p, { fans: 1, duration: 2.4 * s, ease: "power2.in" }, 0.25 * s)
      .to(p, { monitor: 1, duration: 2.1 * s, ease: "none" }, 0.95 * s)
      .to(p, { keyboard: 1, duration: 0.9 * s, ease: "power1.out" }, 1.2 * s)
      .to(p, { desk: 1, duration: 1.0 * s, ease: "power3.out" }, 1.45 * s)
      .to(p, { ambient: 1, duration: 1.9 * s, ease: "power2.inOut" }, 1.6 * s);
    if (!prefersReducedMotion()) {
      timeline
        .to(rig, { surge: 1, duration: 0.18, ease: "power2.out" }, 1.5)
        .to(rig, { surge: 0, duration: 1.4, ease: "power2.out" }, 1.7)
        .to(rig, { fovKick: -1.6, duration: 1.5, ease: "power2.inOut" }, 0.1)
        .to(rig, { fovKick: 0, duration: 1.8, ease: "power2.inOut" }, 1.6);
    }
  } else {
    timeline
      .to(p, { monitor: 0, duration: 0.7 * s, ease: "power2.in" }, 0)
      .to(p, { keyboard: 0, duration: 0.5 * s }, 0.1 * s)
      .to(p, { desk: 0, duration: 0.8 * s, ease: "power2.in" }, 0.25 * s)
      .to(p, { pc: 0, duration: 0.8 * s, ease: "power2.in" }, 0.35 * s)
      .to(p, { ambient: 0, duration: 1.3 * s, ease: "power2.inOut" }, 0.3 * s)
      .to(p, { fans: 0, duration: 2.6 * s, ease: "power1.out" }, 0.4 * s)
      .to(p, { led: 0, duration: 0.2 * s }, 1.0 * s)
      .to(rig, { surge: 0, fovKick: 0, duration: 0.4 * s }, 0);
  }
  sequence = track(timeline);
}

/** Applies a power state with no animation. */
export function setPowerInstant(on: boolean): void {
  sequence?.kill();
  sequence = null;
  gsap.killTweensOf(rig.power);
  const v = on ? 1 : 0;
  Object.assign(rig.power, { led: v, fans: v, pc: v, monitor: v, keyboard: v, desk: v, ambient: v });
  rig.surge = 0;
  rig.fovKick = 0;
}
