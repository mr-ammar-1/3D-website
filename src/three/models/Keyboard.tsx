import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import type { KeyboardId } from "@/types/setup";
import { mats, tinted } from "../materials/library";
import { deskMat } from "../materials/views";
import { live, powerOf, rig } from "../scene/live";
import { DESK } from "../scene/layout";
import { cushion, cyl, rbox, shared } from "../utils/geometry";
import { Pop } from "./Pop";

const U = 0.0194;

/** Tenkeyless rows as key widths in units; negatives are gaps. */
const ROWS: number[][] = [
  [1, -1, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.25, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, -0.25, 1, 1, 1],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, -0.25, 1, 1, 1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75, -1.25, 1],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25, -0.25, 1, 1, 1],
];

interface Key {
  x: number;
  z: number;
  row: number;
  width: number;
  accent: boolean;
}

const KEYS: Key[] = ROWS.flatMap((row, r) => {
  let x = 0;
  const keys: Key[] = [];
  row.forEach((width, i) => {
    if (width > 0) {
      keys.push({
        x: (x + width / 2) * U - 9.125 * U,
        z: (r + (r > 0 ? 0.2 : 0) - 2.6) * U,
        row: r,
        width,
        accent: (r === 0 && i === 0) || width === 2.25 && r === 3,
      });
    }
    x += Math.abs(width);
  });
  return keys;
});

const WIDTH = 18.25 * U + 0.022;
const DEPTH = 6.2 * U + 0.024;

const CAPS: Record<KeyboardId, { cap: string; accent: string; glow: number; spread: number }> = {
  black: { cap: "#2b2d33", accent: "#6a6e79", glow: 0.16, spread: 0 },
  white: { cap: "#eceae6", accent: "#b9b3c9", glow: 0.1, spread: 0 },
  rgb: { cap: "#17181d", accent: "#17181d", glow: 0.85, spread: 1 },
};

function capGeometry(): THREE.BufferGeometry {
  const geometry = rbox(0.0174, 0.009, 0.0174, 0.0022, undefined, undefined, 1);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const lift = (position.getY(i) + 0.0045) / 0.009;
    position.setX(i, position.getX(i) * (1 - 0.2 * lift));
    position.setZ(i, position.getZ(i) * (1 - 0.2 * lift) - 0.0006 * lift);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const matrix = new THREE.Matrix4();
const quaternion = new THREE.Quaternion();
const color = new THREE.Color();
const hsl = { h: 0, s: 0, l: 0 };

const rippleState = { strength: 0, originX: 0, time: 0 };

/** Triggers an outward light & keycap ripple across the keyboard. */
export function triggerKeyRipple(intensity = 1): void {
  rippleState.strength = Math.min(1.5, rippleState.strength + intensity);
  rippleState.originX = (Math.random() - 0.5) * 0.24;
  rippleState.time = 0;
}

function Board({ variant }: { variant: KeyboardId }) {
  const caps = useRef<THREE.InstancedMesh>(null);
  const spec = CAPS[variant];
  const material = useMemo(() => tinted({ roughness: 0.55, emissive: "#ffffff", emissiveIntensity: 0 }), []);
  const materialRef = useRef(material);
  const m = mats();

  useEffect(() => () => material.dispose(), [material]);

  useLayoutEffect(() => {
    const mesh = caps.current;
    if (!mesh) return;
    KEYS.forEach((key, i) => {
      quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), (key.row - 3) * -0.035);
      matrix.compose(
        new THREE.Vector3(key.x, 0.0165 + Math.abs(key.row - 3.2) * 0.0007, key.z),
        quaternion,
        new THREE.Vector3((key.width * U - 0.0012) / 0.0174, 1, 1),
      );
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.set(key.accent ? spec.accent : spec.cap));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [spec]);

  useFrame(({ clock }, dt) => {
    const mesh = caps.current;
    if (!mesh) return;
    const power = powerOf("keyboard");
    const gain = live.sliders.deskLed * 0.4 + 0.6;
    if (rippleState.strength > 0.001) {
      rippleState.time += dt;
      rippleState.strength = Math.max(0, rippleState.strength - dt * 2.4);
    }

    if (variant !== "rgb") {
      materialRef.current.emissiveIntensity = rippleState.strength * 0.35;
      if (rippleState.strength > 0.001) {
        KEYS.forEach((key, i) => {
          const dist = Math.abs(key.x - rippleState.originX);
          const wave = Math.exp(-Math.pow((dist - rippleState.time * 0.55) * 18, 2)) * rippleState.strength;
          quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), (key.row - 3) * -0.035);
          matrix.compose(
            new THREE.Vector3(key.x, 0.0165 + Math.abs(key.row - 3.2) * 0.0007 - wave * 0.0028, key.z),
            quaternion,
            new THREE.Vector3((key.width * U - 0.0012) / 0.0174, 1, 1),
          );
          mesh.setMatrixAt(i, matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
      return;
    }
    materialRef.current.emissiveIntensity = power * spec.glow * gain * (1 + rig.surge + rippleState.strength * 0.45);
    if (power < 0.01) return;
    const t = clock.elapsedTime;
    live.zones.keyboard.getHSL(hsl);
    const { sync, mode } = useSetup.getState().config.lighting;
    KEYS.forEach((key, i) => {
      const phase = key.x * 14 + key.z * 8 - t * (mode === "wave" ? 2.8 : 1.6);
      // A synced board holds one hue and only breathes; otherwise hue travels.
      const shift = sync && mode !== "wave" ? 0 : Math.sin(phase) * (mode === "wave" ? 0.25 : 0.1);
      const breathe =
        mode === "pulse"
          ? 0.55 + 0.45 * Math.sin(t * 2.1)
          : mode === "reactive"
            ? 0.6 + 0.55 * rig.rgbEnergy
            : 0.72 + 0.28 * Math.sin(phase * 1.3);
      const dist = Math.abs(key.x - rippleState.originX);
      const wave = rippleState.strength > 0.001
        ? Math.exp(-Math.pow((dist - rippleState.time * 0.55) * 18, 2)) * rippleState.strength
        : 0;
      const reveal = THREE.MathUtils.clamp(power * 1.5 - (key.x / WIDTH + 0.5) * 0.5, 0, 1);
      color.setHSL((hsl.h + shift + wave * 0.12 + 1) % 1, hsl.s, Math.min(0.85, hsl.l + wave * 0.22)).multiplyScalar((breathe + wave * 0.65) * reveal);
      mesh.setColorAt(i, color);
      if (rippleState.strength > 0.001) {
        quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), (key.row - 3) * -0.035);
        matrix.compose(
          new THREE.Vector3(key.x, 0.0165 + Math.abs(key.row - 3.2) * 0.0007 - wave * 0.0028, key.z),
          quaternion,
          new THREE.Vector3((key.width * U - 0.0012) / 0.0174, 1, 1),
        );
        mesh.setMatrixAt(i, matrix);
      }
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (rippleState.strength > 0.001) mesh.instanceMatrix.needsUpdate = true;
  });

  const body = variant === "white" ? m.offWhite : variant === "rgb" ? m.metalDark : m.metalBlack;
  return (
    <group>
      <mesh
        geometry={shared("kb-body", () => [
          rbox(WIDTH, 0.014, DEPTH, 0.006, [0, 0.007, 0], undefined, 3),
          rbox(0.02, 0.016, 0.02, 0.004, [0, 0.006, -DEPTH / 2 + 0.006]),
        ])}
        material={body}
        castShadow
        receiveShadow
      />
      <mesh geometry={shared("kb-plate", () => [rbox(WIDTH - 0.016, 0.002, DEPTH - 0.016, 0.001, [0, 0.0142, 0])])} material={m.keyGlow} />
      <instancedMesh ref={caps} args={[undefined, undefined, KEYS.length]} geometry={shared("kb-cap", capGeometry)} material={material} castShadow />
    </group>
  );
}

const mouseShape = (v: THREE.Vector3) => {
  const t = v.z / 0.124;
  v.x *= 1 - 0.12 * Math.cos(t * 5);
  if (v.y > 0) v.y *= 0.78 + 0.5 * Math.cos((t - 0.14) * 2.5);
};

export function Keyboard() {
  const variant = useSetup((state) => state.config.keyboard);
  const root = useRef<THREE.Group>(null);
  const m = mats();
  const light = variant === "white";
  const y = DESK.top;

  useFrame(() => {
    if (root.current) root.current.position.y = rig.deskLift;
  });

  return (
    <group ref={root}>
      {/* Desk mat */}
      <mesh position={[0.05, y + 0.0032, -0.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.94, 0.385]} />
        <meshStandardMaterial map={deskMat()} roughness={0.95} bumpMap={null} />
      </mesh>
      <mesh geometry={shared("mat-edge", () => [rbox(0.948, 0.003, 0.393, 0.0014, [0.05, y + 0.0015, -0.9])])} material={m.rubber} receiveShadow />

      <group position={[-0.09, y + 0.003, -0.87]} rotation={[0.05, 0, 0]}>
        <Pop id={variant} drop={0.03}>
          <Board variant={variant} />
        </Pop>
      </group>

      <group position={[0.31, y + 0.003, -0.86]} rotation={[0, -0.08, 0]}>
        <mesh
          geometry={shared("mouse", () => [cushion(0.063, 0.038, 0.12, 0.018, mouseShape, [0, 0.019, 0], [0, 0, 0], [12, 8, 16])])}
          material={light ? m.white : m.black}
          castShadow
        />
        <mesh
          geometry={shared("mouse-wheel", () => [
            cyl(0.0095, 0.0095, 0.007, [0, 0.034, -0.034], [0, 0, Math.PI / 2], 20),
          ])}
          material={m.rubber}
        />
        <mesh
          geometry={shared("mouse-led", () => [
            rbox(0.066, 0.002, 0.1, 0.001, [0, 0.004, 0]),
            rbox(0.014, 0.003, 0.018, 0.001, [0, 0.0375, 0.022], [0.16, 0, 0]),
          ])}
          material={m.keyGlow}
        />
        <mesh
          geometry={shared("mouse-seam", () => [rbox(0.001, 0.004, 0.056, 0.0004, [0, 0.0355, -0.028], [-0.14, 0, 0])])}
          material={m.rubber}
        />
      </group>
    </group>
  );
}
