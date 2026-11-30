import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import type { CaseId } from "@/types/setup";
import { mats } from "../materials/library";
import { live, powerOf, rig } from "../scene/live";
import type { HitBox } from "../scene/anchors";
import { PC_PRESENT, PC_REST } from "../scene/layout";
import { box, cyl, extrude, rbox, roundedRect, shared, torus } from "../utils/geometry";
import { Target } from "../interactions/Interactive";
import { PcHotspots } from "../interactions/PcHotspots";
import { Part, PCInternals } from "./PCInternals";
import { Pop } from "./Pop";

export const CASE_W = 0.23;
export const CASE_H = 0.48;
export const CASE_D = 0.46;

const PC_HIT: HitBox = { center: [0, CASE_H / 2, 0], size: [CASE_W + 0.02, CASE_H + 0.02, CASE_D + 0.02] };

/** The compact case shares the tower's interior at a smaller scale. */
export const caseScale = (id: CaseId): number => (id === "compact" ? 0.78 : 1);

const W = CASE_W;
const H = CASE_H;
const D = CASE_D;
const FOOT = 0.02;

function shell(compact: boolean): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [
    rbox(W, 0.014, D, 0.005, [0, FOOT + 0.007, 0]),
    rbox(0.006, H - FOOT, D, 0.002, [W / 2 - 0.003, (H + FOOT) / 2, 0]),
    // Roof rails.
    rbox(0.026, 0.014, D, 0.005, [-W / 2 + 0.013, H - 0.007, 0]),
    rbox(0.026, 0.014, D, 0.005, [W / 2 - 0.013, H - 0.007, 0]),
    rbox(W, 0.014, 0.07, 0.005, [0, H - 0.007, D / 2 - 0.035]),
    rbox(W, 0.014, 0.03, 0.005, [0, H - 0.007, -D / 2 + 0.015]),
    // Corner pillars on the glass side.
    rbox(0.014, H - FOOT, 0.014, 0.004, [-W / 2 + 0.009, (H + FOOT) / 2, -D / 2 + 0.008]),
    rbox(0.014, H - FOOT, 0.014, 0.004, [-W / 2 + 0.009, (H + FOOT) / 2, D / 2 - 0.012]),
  ];
  const slots = compact ? 10 : 18;
  for (let i = 0; i < slots; i++) {
    const z = -D / 2 + 0.04 + (i / (slots - 1)) * (D - 0.13);
    parts.push(box(W - 0.04, 0.005, 0.0105, [0, H - 0.009, z], [0.5, 0, 0]));
  }
  // Rear plate with fan and I/O openings.
  const rear = roundedRect(W - 0.008, H - FOOT - 0.01, 0.004);
  const hole = new THREE.Path();
  hole.absarc(-0.01, 0.12, 0.054, 0, Math.PI * 2, true);
  rear.holes.push(hole);
  parts.push(extrude(rear, 0.004, 0, [0, (H + FOOT) / 2, -D / 2]));
  if (compact) {
    // Carry handle.
    parts.push(
      rbox(0.014, 0.03, 0.014, 0.004, [0, H + 0.014, -0.11]),
      rbox(0.014, 0.03, 0.014, 0.004, [0, H + 0.014, 0.11]),
      rbox(0.02, 0.012, 0.25, 0.005, [0, H + 0.034, 0]),
    );
  }
  return parts;
}

function hardware(): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.push(rbox(0.04, FOOT, 0.06, 0.006, [x * (W / 2 - 0.03), FOOT / 2, z * (D / 2 - 0.05)]));
  for (let i = 0; i < 7; i++) parts.push(rbox(0.1, 0.011, 0.004, 0.001, [-0.005, 0.2 - i * 0.0 + (i - 3) * 0.019, -D / 2 - 0.002]));
  parts.push(rbox(0.06, 0.004, 0.02, 0.001, [0.04, 0.3, -D / 2 - 0.002]));
  return parts;
}

function frontFrame(): THREE.BufferGeometry[] {
  const shape = roundedRect(W, H - FOOT, 0.012);
  shape.holes.push(roundedRect(W - 0.036, H - FOOT - 0.036, 0.008));
  return [extrude(shape, 0.012, 0.002, [0, (H + FOOT) / 2, D / 2 - 0.008])];
}

function frontMesh(): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 26; i++) parts.push(box(W - 0.036, 0.0026, 0.004, [0, 0.05 + i * 0.0158, D / 2]));
  for (let i = 0; i < 5; i++) parts.push(box(0.0022, H - FOOT - 0.04, 0.003, [-0.076 + i * 0.038, (H + FOOT) / 2, D / 2 - 0.002]));
  return parts;
}

function frontSlats(): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) parts.push(rbox(0.0105, H - FOOT - 0.038, 0.014, 0.003, [-0.08 + i * 0.02, (H + FOOT) / 2, D / 2 + 0.002]));
  return parts;
}

const shellGeometry = (compact: boolean) => shared(`case-shell-${compact}`, () => shell(compact));
const slatsGeometry = () => shared("case-slats", frontSlats);
const meshGeometry = () => shared("case-mesh", frontMesh);

export function prebuildCases(): void {
  shellGeometry(true);
  shellGeometry(false);
  slatsGeometry();
  meshGeometry();
}

function Glass() {
  const ref = useRef<THREE.Group>(null);
  const m = mats();
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const p = rig.panel;
    group.visible = p < 0.995;
    group.position.set(-0.34 * p, -0.02 * p, 0.05 * p);
    group.rotation.y = 0.35 * p;
  });
  return (
    <group ref={ref}>
      <mesh
        geometry={shared("case-glass", () => [
          extrude(roundedRect(D - 0.012, H - FOOT - 0.012, 0.008), 0.004, 0, [-W / 2 - 0.004, (H + FOOT) / 2, 0], [0, Math.PI / 2, 0]),
        ])}
        material={m.glass}
        renderOrder={4}
      />
      <mesh
        geometry={shared("case-glass-edge", () => {
          const shape = roundedRect(D - 0.012, H - FOOT - 0.012, 0.008);
          shape.holes.push(roundedRect(D - 0.036, H - FOOT - 0.036, 0.004));
          const parts: THREE.BufferGeometry[] = [extrude(shape, 0.001, 0, [-W / 2 - 0.0005, (H + FOOT) / 2, 0], [0, Math.PI / 2, 0])];
          for (const y of [-1, 1]) for (const z of [-1, 1]) {
            parts.push(cyl(0.006, 0.006, 0.008, [-W / 2 - 0.004, (H + FOOT) / 2 + y * (H / 2 - 0.034), z * (D / 2 - 0.025)], [0, 0, Math.PI / 2], 18));
          }
          return parts;
        })}
        material={m.metalBlack}
      />
    </group>
  );
}

export function PCCase() {
  const id = useSetup((state) => state.config.pcCase);
  const pose = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const halo = useRef<THREE.Mesh>(null);
  const compact = id === "compact";
  const m = mats();

  useFrame(() => {
    const group = pose.current;
    if (group) {
      const t = rig.present;
      group.position.set(
        THREE.MathUtils.lerp(PC_REST.position[0], PC_PRESENT.position[0], t),
        THREE.MathUtils.lerp(PC_REST.position[1], PC_PRESENT.position[1], t) + Math.sin(t * Math.PI) * 0.08,
        THREE.MathUtils.lerp(PC_REST.position[2], PC_PRESENT.position[2], t),
      );
      group.rotation.y = THREE.MathUtils.lerp(PC_REST.yaw, PC_PRESENT.yaw, t);
    }
    if (light.current) {
      light.current.color.copy(live.zones.pc);
      light.current.intensity = powerOf("pc") * live.sliders.pcRgb * (0.5 + rig.surge * 0.8) * (1 - 0.82 * m.caseInner.color.g) * (1 - 0.5 * rig.panel) + rig.panel * 0.06;
    }
    if (halo.current) halo.current.visible = rig.present < 0.5;
  });

  return (
    <group ref={pose}>
      <group scale={caseScale(id)}>
        <Pop id={id}>
          <Part id="shell">
            <mesh geometry={shellGeometry(compact)} material={m.caseBody} castShadow receiveShadow />
            <mesh geometry={shared("case-hardware", hardware)} material={m.metalDark} castShadow />
            <mesh geometry={shared("case-tray", () => [rbox(0.004, H - 0.06, D - 0.02, 0.001, [W / 2 - 0.014, H / 2 + 0.01, 0])])} material={m.caseInner} receiveShadow />
            <mesh
              geometry={shared("case-button", () => [
                cyl(0.009, 0.009, 0.005, [0.06, H, D / 2 - 0.03], undefined, 24),
                rbox(0.014, 0.002, 0.006, 0.001, [0.02, H + 0.0005, D / 2 - 0.03]),
                rbox(0.014, 0.002, 0.006, 0.001, [-0.005, H + 0.0005, D / 2 - 0.03]),
              ])}
              material={m.metalBlack}
            />
            <mesh geometry={shared("case-button-led", () => [torus(0.0098, 0.0012, [0.06, H + 0.0018, D / 2 - 0.03], [Math.PI / 2, 0, 0], 28, Math.PI * 2, 6)])} material={m.powerLed} />
          </Part>
          <Part id="front">
            <mesh geometry={shared("case-front", frontFrame)} material={m.caseBody} castShadow />
            {compact ? (
              <mesh geometry={slatsGeometry()} material={m.walnut} castShadow />
            ) : (
              <mesh geometry={meshGeometry()} material={m.caseBody} castShadow />
            )}
          </Part>
          <PCInternals />
          <Glass />
        </Pop>
        <PcHotspots />
        <Target id="pcCase" hit={PC_HIT} />
        <pointLight ref={light} position={[-0.06, 0.3, 0.06]} distance={1.9} decay={1.6} />
      </group>
      {/* Light thrown onto the top of the cabinet. */}
      <mesh ref={halo} position={[-0.12, 0.004, 0.06]} rotation={[-Math.PI / 2, 0, 0]} material={m.washPc} renderOrder={3}>
        <planeGeometry args={[0.95, 0.95]} />
      </mesh>
    </group>
  );
}
