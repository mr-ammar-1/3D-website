import type { PerspectiveCamera, Vector3 } from "three";
import * as THREE from "three";
import { insets } from "@/store/sceneApi";
import type { CameraPreset, CaseId, ComponentId, PcPartId } from "@/types/setup";
import { CHAIR_POSE, PART_BOXES } from "./anchors";
import { PC_PRESENT } from "./layout";

type V3 = [number, number, number];

export interface View {
  position: V3;
  target: V3;
  /** Width-to-height ratio the framing was composed for. */
  aspect: number;
}

export const FOV = 34;

export const VIEWS = {
  landing: { position: [0.7, 1.5, 3.5], target: [0.36, 1.24, -1.0], aspect: 1.16 },
  full: { position: [1.75, 1.78, 4.0], target: [0.18, 1.2, -0.85], aspect: 1.3 },
  desk: { position: [0.62, 1.66, 1.35], target: [0.12, 0.98, -1.15], aspect: 1.3 },
  pc: { position: [1.18, 1.18, 0.45], target: [1.58, 0.86, -1.2], aspect: 0.9 },
  workspace: { position: [-1.5, 1.5, 0.75], target: [0.12, 0.95, -1.12], aspect: 1.25 },
  showcase: { position: [1.5, 1.55, 4.1], target: [0.12, 1.16, -0.85], aspect: 1.6 },
  explore: { position: [0.2, 1.5, 1.98], target: [0.79, 1.24, 0.42], aspect: 0.8 },
  exploded: { position: [0.16, 1.62, 2.4], target: [0.72, 1.2, 0.46], aspect: 0.9 },
} satisfies Record<string, View>;

export const PRESET_VIEWS: Record<CameraPreset, View> = {
  full: VIEWS.full,
  desk: VIEWS.desk,
  pc: VIEWS.pc,
  workspace: VIEWS.workspace,
};

const [cx, , cz] = CHAIR_POSE.position;

export const FOCUS_VIEWS: Record<ComponentId, View> = {
  desk: { position: [0.95, 1.5, 1.0], target: [0, 0.68, -1.1], aspect: 1.2 },
  pcCase: VIEWS.pc,
  monitor: { position: [0.3, 1.36, 0.42], target: [0.02, 1.16, -1.32], aspect: 1.25 },
  keyboard: { position: [0.2, 1.32, -0.12], target: [0.05, 0.75, -0.88], aspect: 1.1 },
  chair: { position: [cx + 1.75, 1.25, cz + 1.95], target: [cx, 0.66, cz], aspect: 0.9 },
  headphones: { position: [0.96, 1.16, -0.2], target: [0.74, 0.86, -0.98], aspect: 0.9 },
  microphone: { position: [0.98, 1.22, -0.05], target: [0.72, 0.98, -1.1], aspect: 0.9 },
  speakers: { position: [-0.5, 1.2, -0.25], target: [-0.94, 0.86, -1.36], aspect: 0.9 },
  plant: { position: [-0.7, 1.25, 1.75], target: [-2.5, 0.75, -0.4], aspect: 0.9 },
  lamp: { position: [-0.45, 1.3, 0.15], target: [-0.98, 0.98, -1.0], aspect: 0.9 },
  decor: { position: [-1.35, 1.6, 0.75], target: [-2.3, 1.35, -1.6], aspect: 0.9 },
  streamDeck: { position: [-0.25, 1.15, -0.25], target: [-0.46, 0.8, -0.86], aspect: 0.9 },
  clock: { position: [0.18, 1.08, -0.35], target: [0, 0.78, -1.16], aspect: 0.95 },
};

const scratch = new THREE.Vector3();
const axis = new THREE.Vector3(0, 1, 0);

/** Camera for one PC part, in either the assembled or the exploded layout. */
export function partView(part: PcPartId, pcCase: CaseId, exploded: boolean): View {
  const { center, explode } = PART_BOXES[part];
  const scale = pcCase === "compact" ? 0.78 : 1;
  scratch
    .set(
      center[0] + (exploded ? explode[0] : 0),
      center[1] + (exploded ? explode[1] : 0),
      center[2] + (exploded ? explode[2] : 0),
    )
    .multiplyScalar(scale)
    .applyAxisAngle(axis, PC_PRESENT.yaw);
  const target: V3 = [
    PC_PRESENT.position[0] + scratch.x,
    PC_PRESENT.position[1] + scratch.y,
    PC_PRESENT.position[2] + scratch.z,
  ];
  return { target, position: [target[0] - 0.42, target[1] + 0.18, target[2] + 0.86], aspect: 0.85 };
}

interface CameraState {
  camera: PerspectiveCamera | null;
  controls: { target: Vector3; enabled: boolean; update: () => void } | null;
  size: { width: number; height: number };
  insets: typeof insets;
  /** Eased offsets currently applied to the projection. */
  shift: { x: number; y: number };
}

export const cameraState: CameraState = {
  camera: null,
  controls: null,
  size: { width: 1, height: 1 },
  insets,
  shift: { x: 0, y: 0 },
};

/** How far to pull a view back so it fits the uncovered part of the canvas. */
export function fitFactor(aspect: number): number {
  const { size } = cameraState;
  const freeW = Math.max(160, size.width - insets.left - insets.right);
  const freeH = Math.max(160, size.height - insets.top - insets.bottom);
  const byWidth = aspect / (freeW / size.height);
  const byHeight = size.height / freeH;
  return THREE.MathUtils.clamp(Math.max(byWidth, byHeight * 0.94, 1), 1, 2.6);
}
