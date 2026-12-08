import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import { CHAIR_POSE } from "../scene/anchors";
import { mats } from "../materials/library";
import { at, capsule, cushion, cyl, rbox, rod, roundOutline, shared, torus, tube, type V3 } from "../utils/geometry";
import { Pop } from "./Pop";

/* All chairs face +z with the floor at y = 0. */

function starBase(legs: number, reach: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [cyl(0.045, 0.06, 0.07, [0, 0.11, 0]), cyl(0.03, 0.036, 0.04, [0, 0.16, 0])];
  for (let i = 0; i < legs; i++) {
    const a = (i / legs) * Math.PI * 2 + 0.3;
    const tip: V3 = [Math.sin(a) * reach, 0.075, Math.cos(a) * reach];
    parts.push(
      at(rbox(0.05, 0.03, reach, 0.012), [Math.sin(a) * reach * 0.5, 0.098, Math.cos(a) * reach * 0.5], [0.09, a, 0], [1, 1, 1]),
      cyl(0.024, 0.024, 0.03, [tip[0], 0.07, tip[2]]),
    );
  }
  return parts;
}

function casters(legs: number, reach: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < legs; i++) {
    const a = (i / legs) * Math.PI * 2 + 0.3;
    for (const side of [-0.016, 0.016]) {
      parts.push(
        at(cyl(0.028, 0.028, 0.016, undefined, [0, 0, Math.PI / 2], 18), [
          Math.sin(a) * reach + Math.cos(a) * side,
          0.028,
          Math.cos(a) * reach - Math.sin(a) * side,
        ], [0, a, 0]),
      );
    }
  }
  return parts;
}

const piston = () => [
  cyl(0.026, 0.026, 0.14, [0, 0.23, 0]),
  cyl(0.016, 0.016, 0.16, [0, 0.34, 0]),
  rbox(0.2, 0.04, 0.26, 0.012, [0, 0.405, -0.02]),
  rod([0.1, 0.4, 0.03], [0.26, 0.385, 0.05], 0.006),
  rbox(0.05, 0.012, 0.026, 0.005, [0.27, 0.385, 0.05]),
];

function arms(x: number): THREE.BufferGeometry[] {
  return [-1, 1].flatMap((s) => [
    rod([s * 0.1, 0.405, 0], [s * x, 0.4, 0], 0.014),
    rbox(0.04, 0.19, 0.06, 0.014, [s * x, 0.5, 0]),
    rbox(0.03, 0.1, 0.044, 0.01, [s * x, 0.6, 0]),
  ]);
}

const armPads = (x: number): THREE.BufferGeometry[] =>
  [-1, 1].map((s) =>
    cushion(0.1, 0.03, 0.27, 0.014, (v) => {
      v.y -= Math.max(0, v.z - 0.06) ** 2 * 0.8;
    }, [s * x, 0.66, 0.03], [0, -s * 0.06, 0], [6, 4, 10]),
  );

const seatShape = (v: THREE.Vector3) => {
  roundOutline(v, 0.5, 0.48, 0.13, "z");
  v.y -= Math.max(0, v.z - 0.1) ** 2 * 1.2;
  if (v.y > 0) v.y += v.x ** 2 * 0.28 - 0.008;
};

/** Rounded-square outline shared by the hoop and the mesh stretched across it. */
function hoopPoint(angle: number, radius = 1): V3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const x = Math.sign(c) * Math.abs(c) ** 0.55 * 0.235 * radius;
  const y = Math.sign(s) * Math.abs(s) ** 0.55 * 0.3 * radius;
  const z = x ** 2 * 0.95 + Math.sin((y + 0.12) * 5.2) * 0.028 - Math.max(0, y) ** 2 * 0.34;
  return [x, 0.82 + y, -0.3 + z];
}

function meshPanel(): THREE.BufferGeometry {
  const geometry = new THREE.RingGeometry(0.02, 1, 64, 10);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    position.setXYZ(i, ...hoopPoint(Math.atan2(y, x), Math.hypot(x, y)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function Ergonomic() {
  const m = mats();
  return (
    <group>
      <mesh geometry={shared("ergo-frame", () => [
        ...starBase(5, 0.31),
        ...piston(),
        ...arms(0.31),
        // Spine, yoke and perimeter hoop.
        tube([[0, 0.4, -0.14], [0, 0.46, -0.29], [0, 0.68, -0.335], [0, 0.92, -0.35], [0, 1.16, -0.35]], 0.02, 28, 10),
        rbox(0.16, 0.05, 0.03, 0.012, [0, 0.94, -0.335]),
        tube([[0, 0.94, -0.345], [-0.12, 1.0, -0.33], [-0.2, 1.06, -0.305]], 0.011, 14),
        tube([[0, 0.94, -0.345], [0.12, 1.0, -0.33], [0.2, 1.06, -0.305]], 0.011, 14),
        tube([[0, 0.72, -0.34], [-0.12, 0.64, -0.315], [-0.2, 0.58, -0.27]], 0.011, 14),
        tube([[0, 0.72, -0.34], [0.12, 0.64, -0.315], [0.2, 0.58, -0.27]], 0.011, 14),
      ])} material={m.metalBlack} castShadow />
      <mesh geometry={shared("ergo-hoop", () => {
        const points: V3[] = [];
        for (let i = 0; i <= 40; i++) {
          points.push(hoopPoint((i / 40) * Math.PI * 2));
        }
        return [tube(points, 0.0105, 90, 8)];
      })} material={m.black} castShadow />
      <mesh geometry={shared("ergo-mesh", () => [
        meshPanel(),
      ])} material={m.meshBack} castShadow />
      <mesh geometry={shared("ergo-soft", () => [
        cushion(0.51, 0.085, 0.5, 0.04, seatShape, [0, 0.468, 0.01]),
        cushion(0.29, 0.14, 0.05, 0.024, (v) => { roundOutline(v, 0.29, 0.14, 0.055); v.z += v.x ** 2 * 1.5; }, [0, 1.24, -0.315], [-0.12, 0, 0]),
        cushion(0.28, 0.12, 0.026, 0.012, (v) => { roundOutline(v, 0.28, 0.12, 0.05); v.z += v.x ** 2 * 0.95; }, [0, 0.68, -0.322]),
      ])} material={m.fabricBlack} castShadow receiveShadow />
      <mesh geometry={shared("ergo-pads", () => armPads(0.31))} material={m.rubber} castShadow />
      <mesh geometry={shared("casters-5", () => casters(5, 0.31))} material={m.rubber} castShadow />
    </group>
  );
}

function Gaming() {
  const m = mats();
  const waist = (y: number) => 1 - 0.16 * Math.exp(-((y + 0.16) ** 2) * 22) + 0.04 * Math.max(0, y - 0.1);
  return (
    <group>
      <mesh geometry={shared("gaming-shell", () => [
        cushion(0.52, 0.11, 0.5, 0.05, seatShape, [0, 0.46, 0.01]),
        cushion(0.42, 0.84, 0.09, 0.044, (v) => {
          roundOutline(v, 0.42, 0.84, 0.1);
          v.x *= waist(v.y);
          v.z -= Math.max(0, v.y - 0.1) ** 2 * 0.2;
          if (v.y > 0.28) v.x *= 1 - (v.y - 0.28) * 0.75;
        }, [0, 0.9, -0.28], [-0.12, 0, 0], [16, 24, 6]),
        // Seat and shoulder bolsters.
        ...[-1, 1].map((s) => cushion(0.1, 0.12, 0.44, 0.046, (v) => { v.y -= Math.max(0, v.z - 0.08) ** 2 * 1.4; }, [s * 0.235, 0.492, 0.02], [0, 0, s * 0.32], [6, 6, 12])),
        ...[-1, 1].map((s) => cushion(0.1, 0.62, 0.12, 0.046, (v) => {
          v.x += s * (0.05 * Math.sin((v.y + 0.3) * 4.6));
          v.z += 0.03 * Math.cos(v.y * 5);
        }, [s * 0.215, 0.86, -0.235], [-0.12, s * -0.42, 0], [6, 20, 6])),
      ])} material={m.leatherWhite} castShadow receiveShadow />
      <mesh geometry={shared("gaming-accent", () => [
        cushion(0.22, 0.62, 0.05, 0.022, (v) => { v.z -= Math.max(0, v.y - 0.1) ** 2 * 0.2; }, [0, 0.86, -0.243], [-0.12, 0, 0]),
        cushion(0.27, 0.05, 0.4, 0.024, seatShape, [0, 0.508, 0.02]),
        cushion(0.28, 0.14, 0.075, 0.036, undefined, [0, 1.14, -0.255], [-0.16, 0, 0]),
        cushion(0.3, 0.16, 0.08, 0.038, undefined, [0, 0.66, -0.2], [-0.06, 0, 0]),
      ])} material={m.leatherBlack} castShadow receiveShadow />
      <mesh geometry={shared("gaming-frame", () => [
        ...starBase(5, 0.33),
        ...piston(),
        ...arms(0.33),
        ...[-1, 1].map((s) => torus(0.042, 0.013, [s * 0.1, 1.17, -0.31], [0.1, 0, 0], 28)),
        ...[-1, 1].map((s) => rbox(0.03, 0.15, 0.1, 0.012, [s * 0.255, 0.5, -0.24])),
        rod([-0.11, 0.66, -0.28], [0.11, 0.66, -0.28], 0.008),
      ])} material={m.metalBlack} castShadow />
      <mesh geometry={shared("gaming-pads", () => armPads(0.33))} material={m.rubber} castShadow />
      <mesh geometry={shared("casters-5b", () => casters(5, 0.33))} material={m.rubber} castShadow />
    </group>
  );
}

function Office() {
  const m = mats();
  return (
    <group>
      <mesh geometry={shared("office-ply", () => [
        cushion(0.5, 0.36, 0.014, 0.006, (v) => { roundOutline(v, 0.5, 0.36, 0.13); v.z += v.x ** 2 * 1.5 - Math.max(0, -v.y) ** 2 * 0.2; }, [0, 0.76, -0.262], [-0.14, 0, 0], [18, 10, 2]),
        cushion(0.5, 0.014, 0.48, 0.006, seatShape, [0, 0.43, 0], [0, 0, 0], [16, 2, 16]),
      ])} material={m.oak} castShadow receiveShadow />
      <mesh geometry={shared("office-soft", () => [
        cushion(0.47, 0.33, 0.04, 0.018, (v) => { roundOutline(v, 0.47, 0.33, 0.12); v.z += v.x ** 2 * 1.5 - Math.max(0, -v.y) ** 2 * 0.2; }, [0, 0.76, -0.234], [-0.14, 0, 0]),
        cushion(0.48, 0.055, 0.45, 0.026, seatShape, [0, 0.463, 0.005]),
      ])} material={m.fabricGrey} castShadow receiveShadow />
      <mesh geometry={shared("office-frame", () => [
        ...starBase(4, 0.3),
        ...piston().slice(0, 3),
        ...[-1, 1].map((s) => tube([[s * 0.1, 0.4, -0.1], [s * 0.13, 0.46, -0.28], [s * 0.13, 0.66, -0.285], [s * 0.13, 0.78, -0.268]], 0.011, 22)),
        ...[-1, 1].map((s) => tube([[s * 0.14, 0.41, 0.12], [s * 0.29, 0.44, 0.13], [s * 0.3, 0.62, 0.12], [s * 0.3, 0.645, 0.02], [s * 0.3, 0.64, -0.12], [s * 0.26, 0.66, -0.22]], 0.011, 36)),
      ])} material={m.chrome} castShadow />
      <mesh geometry={shared("office-pads", () => [-1, 1].map((s) => capsule(0.018, 0.16, [s * 0.3, 0.65, -0.03], [Math.PI / 2, 0, 0])))} material={m.oak} castShadow />
      <mesh geometry={shared("casters-4", () => casters(4, 0.3))} material={m.rubber} castShadow />
    </group>
  );
}

export function Chair() {
  const chair = useSetup((state) => state.config.chair);
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }, dt) => {
    if (!group.current) return;
    const focused = useUi.getState().selected === "chair";
    const sway = focused ? Math.sin(clock.elapsedTime * 1.1) * 0.08 : 0;
    const goal = CHAIR_POSE.yaw + sway;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, goal, 5, dt);
  });

  return (
    <group ref={group} position={CHAIR_POSE.position} rotation={[0, CHAIR_POSE.yaw, 0]}>
      <Pop id={chair}>
        {chair === "ergonomic" ? <Ergonomic /> : chair === "gaming" ? <Gaming /> : <Office />}
      </Pop>
      <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats().contact}>
        <planeGeometry args={[1.05, 1.05]} />
      </mesh>
    </group>
  );
}

/** All three chairs, undrawn, so switching later is instant. */
export function ChairWarmup() {
  return (
    <group visible={false}>
      <Ergonomic />
      <Gaming />
      <Office />
    </group>
  );
}
