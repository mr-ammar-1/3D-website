import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import type { DeskId, MonitorId } from "@/types/setup";
import { mats } from "../materials/library";
import { powerOf, rig } from "../scene/live";
import { DESK, PEDESTAL, ROOM } from "../scene/layout";
import { box, rbox, rod, shared } from "../utils/geometry";
import { Pop } from "./Pop";

const FINISH: Record<DeskId, "walnut" | "blackAsh" | "oak"> = {
  walnut: "walnut",
  black: "blackAsh",
  oak: "oak",
};

const SHELF_WIDTH: Record<MonitorId, number> = { single: 1.05, dual: 1.5, ultrawide: 1.3, triple: 1.7 };

function baseFrame() {
  const { z, width, depth } = DESK;
  const parts: THREE.BufferGeometry[] = [];
  for (const x of [-width / 2 + 0.16, width / 2 - 0.16]) {
    parts.push(
      rbox(0.086, 0.5, 0.11, 0.01, [x, 0.27, z]),
      rbox(0.085, 0.03, depth - 0.1, 0.01, [x, 0.018, z]),
    );
  }
  return parts;
}

function upperFrame() {
  const { z, width, top, depth } = DESK;
  const parts = [
    box(width - 0.3, 0.05, 0.05, [0, top - 0.075, z - 0.26]),
    box(width - 0.3, 0.05, 0.05, [0, top - 0.075, z + 0.2]),
    rbox(1.1, 0.07, 0.14, 0.012, [0.1, top - 0.1, z - 0.3]),
  ];
  for (const x of [-width / 2 + 0.16, width / 2 - 0.16]) {
    parts.push(
      rbox(0.064, 0.56, 0.088, 0.008, [x, top - 0.32, z]),
      rbox(0.07, 0.035, depth - 0.16, 0.008, [x, top - 0.055, z]),
    );
  }
  return parts;
}

function drawers() {
  const x = -DESK.width / 2 + 0.5;
  return [
    rbox(0.42, 0.5, 0.56, 0.012, [x, 0.39, DESK.z - 0.02]),
    ...[0, 1, 2].map((i) => rbox(0.404, 0.152, 0.02, 0.006, [x, 0.555 - i * 0.162, DESK.z + 0.268])),
  ];
}

export function Desk() {
  const finish = useSetup((state) => state.config.desk);
  const monitor = useSetup((state) => state.config.monitor);
  const top = useRef<THREE.Mesh>(null);
  const shelf = useRef<THREE.Mesh>(null);
  const cabinet = useRef<THREE.Mesh>(null);
  const lifting = useRef<THREE.Group>(null);
  const strips = useRef<THREE.Group>(null);
  const applied = useRef(finish);
  const m = mats();

  // Crossing between finishes: dip to black, swap the texture, come back up.
  useEffect(() => {
    if (applied.current === finish) return;
    const lib = mats();
    const from = lib[FINISH[applied.current]];
    const to = lib[FINISH[finish]];
    applied.current = finish;
    const fade = { v: 1 };
    const meshes = [top.current, shelf.current, cabinet.current];
    const assign = () => meshes.forEach((mesh) => mesh && Object.assign(mesh, { material: to }));
    const tween = gsap
      .timeline()
      .to(fade, { v: 0.08, duration: 0.2, ease: "power2.in", onUpdate: () => from.color.setScalar(fade.v) })
      .add(() => {
        from.color.setScalar(1);
        to.color.setScalar(fade.v);
        assign();
      })
      .to(fade, { v: 1, duration: 0.45, ease: "power2.out", onUpdate: () => to.color.setScalar(fade.v) });
    return () => {
      tween.kill();
      from.color.setScalar(1);
      to.color.setScalar(1);
      assign();
    };
  }, [finish]);

  // LED runs light from the centre outward as power arrives, and desktop lifts for standing pose.
  useFrame(() => {
    if (strips.current) strips.current.scale.x = Math.max(0.0001, powerOf("desk"));
    if (lifting.current) lifting.current.position.y = rig.deskLift;
  });

  const wood = m[FINISH[finish]];
  const { z, width, depth, top: h } = DESK;
  return (
    <group>
      <mesh geometry={shared("desk-base-frame", baseFrame)} material={m.metalBlack} castShadow receiveShadow />
      <mesh geometry={shared("desk-drawers", drawers)} material={m.charcoal} castShadow receiveShadow />
      <mesh
        geometry={shared("desk-handles", () =>
          [0, 1, 2].map((i) => rbox(0.13, 0.01, 0.014, 0.004, [-width / 2 + 0.5, 0.6 - i * 0.162, z + 0.284])),
        )}
        material={m.metalGrey}
      />

      <group ref={lifting}>
        <mesh
          ref={top}
          geometry={shared("desk-top", () => [rbox(width, 0.042, depth, 0.012, [0, h - 0.021, z], undefined, 3)])}
          material={wood}
          castShadow
          receiveShadow
        />
        <mesh geometry={shared("desk-upper-frame", upperFrame)} material={m.metalBlack} castShadow receiveShadow />

        {/* Raised shelf carrying the displays. */}
        <Pop id={`shelf-${SHELF_WIDTH[monitor]}`}>
          <mesh
            ref={shelf}
            geometry={shared(`riser-${monitor}`, () => [rbox(SHELF_WIDTH[monitor], 0.022, 0.25, 0.006, [0, DESK.shelf - 0.011, z - 0.22])])}
            material={wood}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={shared(`riser-legs-${monitor}`, () =>
              [-1, 0, 1].map((side) => rbox(0.016, DESK.shelf - h - 0.02, 0.21, 0.004, [side * (SHELF_WIDTH[monitor] / 2 - 0.09), (DESK.shelf + h) / 2 - 0.01, z - 0.22])),
            )}
            material={m.metalBlack}
            castShadow
          />
        </Pop>

        {/* Lit channels: back edge, shelf underside and front lip. */}
        <group ref={strips}>
          <mesh
            geometry={shared("desk-leds", () => [
              rbox(width - 0.08, 0.012, 0.014, 0.005, [0, h - 0.03, z - depth / 2 - 0.006]),
              rbox(width - 0.14, 0.009, 0.012, 0.004, [0, h - 0.048, z + depth / 2 - 0.03]),
              rbox(0.98, 0.006, 0.01, 0.003, [0, DESK.shelf - 0.026, z - 0.11]),
            ])}
            material={m.ledDesk}
          />
        </group>
        <mesh position={[0, 0.98, ROOM.back + 0.075]} material={m.washDesk} renderOrder={3}>
          <planeGeometry args={[2.3, 0.75]} />
        </mesh>
        <mesh position={[0, 0.5, ROOM.back + 0.075]} rotation={[0, 0, Math.PI]} material={m.washDesk} renderOrder={3}>
          <planeGeometry args={[2.3, 0.6]} />
        </mesh>
      </group>
      <mesh position={[0, 0.012, z + 0.35]} rotation={[-Math.PI / 2, 0, 0]} material={m.washSign} renderOrder={3}>
        <planeGeometry args={[3.0, 1.5]} />
      </mesh>
      <mesh position={[0, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} material={m.contact}>
        <planeGeometry args={[width + 0.5, depth + 0.5]} />
      </mesh>

      {/* Cabinet the PC stands on. */}
      <group position={[PEDESTAL.x, 0, PEDESTAL.z]}>
        <mesh
          ref={cabinet}
          geometry={shared("cabinet", () => [rbox(PEDESTAL.width, PEDESTAL.height - 0.08, PEDESTAL.depth, 0.012, [0, PEDESTAL.height / 2 + 0.04, 0], undefined, 3)])}
          material={wood}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={shared("cabinet-detail", () => [
            rbox(PEDESTAL.width - 0.08, 0.08, PEDESTAL.depth - 0.08, 0.006, [0, 0.04, 0]),
            box(PEDESTAL.width - 0.02, 0.004, 0.004, [0, PEDESTAL.height * 0.56, PEDESTAL.depth / 2]),
            rod([-0.07, PEDESTAL.height * 0.76, PEDESTAL.depth / 2 + 0.014], [0.07, PEDESTAL.height * 0.76, PEDESTAL.depth / 2 + 0.014], 0.005),
            rod([-0.07, PEDESTAL.height * 0.36, PEDESTAL.depth / 2 + 0.014], [0.07, PEDESTAL.height * 0.36, PEDESTAL.depth / 2 + 0.014], 0.005),
          ])}
          material={m.metalBlack}
        />
        <mesh
          geometry={shared("cabinet-led", () => [rbox(PEDESTAL.width - 0.06, 0.008, 0.01, 0.003, [0, 0.074, PEDESTAL.depth / 2 - 0.02])])}
          material={m.ledDesk}
        />
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.contact}>
          <planeGeometry args={[PEDESTAL.width + 0.35, PEDESTAL.depth + 0.35]} />
        </mesh>
      </group>
    </group>
  );
}
