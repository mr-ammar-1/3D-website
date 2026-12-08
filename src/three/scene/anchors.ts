import type { ComponentId, MonitorId, PcPartId } from "@/types/setup";
import { EXPLODE } from "../animations/explodedView";
import { DESK } from "./layout";

type V3 = [number, number, number];

export interface HitBox {
  center: V3;
  size: V3;
  yaw?: number;
}

export const CHAIR_POSE = { position: [-0.62, 0, 0.0] as V3, yaw: 0.85 };

const MONITOR_BOX: Record<MonitorId, V3> = {
  single: [0.74, 0.5, 0.2],
  dual: [1.46, 0.5, 0.26],
  ultrawide: [1.16, 0.56, 0.28],
  triple: [2.08, 0.5, 0.38],
};

export function monitorBox(monitor: MonitorId): HitBox {
  return { center: [0, 1.16, DESK.z - (monitor === "triple" ? 0.13 : 0.2)], size: MONITOR_BOX[monitor] };
}

/** Clickable volumes in world space. The PC's is attached to its own group. */
export const HIT_BOXES: Partial<Record<ComponentId, HitBox[]>> = {
  desk: [{ center: [0, 0.4, DESK.z], size: [2.34, 0.72, 0.9] }],
  keyboard: [{ center: [-0.09, DESK.top + 0.02, -0.87], size: [0.4, 0.06, 0.17] }],
  chair: [{ center: [CHAIR_POSE.position[0], 0.64, CHAIR_POSE.position[2]], size: [0.7, 1.3, 0.72], yaw: CHAIR_POSE.yaw }],
  headphones: [{ center: [0.74, DESK.top + 0.115, -0.98], size: [0.23, 0.25, 0.16], yaw: -0.5 }],
  microphone: [{ center: [0.83, DESK.top + 0.2, -1.17], size: [0.52, 0.44, 0.46] }],
  speakers: [
    { center: [-0.98, DESK.top + 0.125, -1.36], size: [0.18, 0.27, 0.2], yaw: 0.28 },
    { center: [0.94, DESK.top + 0.125, -1.36], size: [0.18, 0.27, 0.2], yaw: -0.28 },
  ],
  plant: [
    { center: [-2.62, 0.68, -0.32], size: [0.9, 1.36, 0.9] },
    { center: [0.98, DESK.top + 0.11, -0.86], size: [0.2, 0.22, 0.2] },
  ],
  lamp: [{ center: [-0.94, DESK.top + 0.24, -1.0], size: [0.46, 0.5, 0.34] }],
  decor: [{ center: [-2.3, 1.78, -1.62], size: [1.24, 0.78, 0.28] }],
  streamDeck: [{ center: [-0.46, DESK.top + 0.05, -0.86], size: [0.15, 0.11, 0.11], yaw: 0.26 }],
  clock: [{ center: [0, DESK.top + 0.03, -1.16], size: [0.24, 0.08, 0.08] }],
};

export interface PartBox {
  center: V3;
  size: V3;
  explode: V3;
}

/** Bounds of each PC part in case space, for labels, framing and highlights. */
export const PART_BOXES: Record<PcPartId, PartBox> = {
  motherboard: { center: [0.08, 0.285, -0.065], size: [0.05, 0.28, 0.25], explode: EXPLODE.motherboard.offset },
  cooler: { center: [0.055, 0.335, -0.089], size: [0.06, 0.08, 0.08], explode: EXPLODE.cooler.offset },
  gpu: { center: [-0.048, 0.188, -0.026], size: [0.06, 0.13, 0.3], explode: EXPLODE.gpu.offset },
  ram: { center: [0.06, 0.335, -0.003], size: [0.055, 0.146, 0.05], explode: EXPLODE.ram.offset },
  psu: { center: [0.005, 0.084, -0.135], size: [0.16, 0.095, 0.16], explode: EXPLODE.psu.offset },
  storage: { center: [0, 0.086, 0.085], size: [0.11, 0.095, 0.122], explode: EXPLODE.storage.offset },
  fans: { center: [0, 0.222, 0.196], size: [0.13, 0.38, 0.034], explode: EXPLODE.fans.offset },
  radiator: { center: [0, 0.435, 0], size: [0.134, 0.066, 0.32], explode: EXPLODE.radiator.offset },
};
