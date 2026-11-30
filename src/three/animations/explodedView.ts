import gsap from "gsap";
import * as THREE from "three";
import type { PcPartId } from "@/types/setup";
import { rig } from "../scene/live";
import { motionScale } from "../utils/motion";
import { track } from "./tracker";

export type ExplodeId = PcPartId | "shell" | "front" | "rearFan";

interface ExplodeSpec {
  /** Where the part travels, in the PC's own space (-x faces the glass). */
  offset: [number, number, number];
  /** 0-1; later parts leave later and return first. */
  delay: number;
}

export const EXPLODE: Record<ExplodeId, ExplodeSpec> = {
  shell: { offset: [0.13, 0, -0.04], delay: 0 },
  front: { offset: [0.08, 0, 0.33], delay: 0.05 },
  fans: { offset: [0.0, 0, 0.2], delay: 0.15 },
  rearFan: { offset: [0.03, 0.06, -0.26], delay: 0.15 },
  radiator: { offset: [-0.02, 0.24, 0], delay: 0.1 },
  motherboard: { offset: [-0.02, 0.01, -0.02], delay: 0.2 },
  psu: { offset: [-0.16, -0.15, -0.16], delay: 0.3 },
  storage: { offset: [-0.18, -0.15, 0.1], delay: 0.35 },
  ram: { offset: [-0.2, 0.09, 0.12], delay: 0.45 },
  cooler: { offset: [-0.2, 0.04, -0.03], delay: 0.5 },
  gpu: { offset: [-0.34, -0.02, -0.03], delay: 0.6 },
};

const STAGGER = 0.6;

/** Applies the shared explode value to one part. */
export function applyExplode(object: THREE.Object3D, id: ExplodeId): void {
  const { offset, delay } = EXPLODE[id];
  const t = THREE.MathUtils.clamp(rig.explode * (1 + STAGGER) - delay, 0, 1);
  const eased = t * t * (3 - 2 * t);
  object.position.set(offset[0] * eased, offset[1] * eased, offset[2] * eased);
}

export function animateExplode(exploded: boolean, duration = 1.9): gsap.core.Tween {
  return track(
    gsap.to(rig, {
      explode: exploded ? 1 : 0,
      duration: duration * motionScale(),
      ease: "power2.inOut",
      overwrite: "auto",
    }),
  );
}

/** Presents the PC and removes (or refits) the glass panel. */
export function animatePanel(open: boolean): gsap.core.Timeline {
  const s = motionScale();
  const timeline = gsap.timeline();
  if (open) {
    timeline
      .to(rig, { present: 1, dim: 1, duration: 1.5 * s, ease: "power3.inOut", overwrite: "auto" }, 0)
      .to(rig, { panel: 1, duration: 1.1 * s, ease: "power2.inOut", overwrite: "auto" }, 0.75 * s);
  } else {
    timeline
      .to(rig, { panel: 0, duration: 0.9 * s, ease: "power2.inOut", overwrite: "auto" }, 0)
      .to(rig, { present: 0, dim: 0, duration: 1.4 * s, ease: "power3.inOut", overwrite: "auto" }, 0.3 * s);
  }
  return track(timeline);
}
