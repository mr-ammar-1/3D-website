import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { THEMES } from "@/data/themes";
import { useSetup } from "@/store/setupStore";
import type { MonitorId } from "@/types/setup";
import { mats } from "../materials/library";
import { ScreenTexture } from "../materials/screens";
import { live, powerOf, rig } from "../scene/live";
import { DESK } from "../scene/layout";
import { cushion, cyl, rbox, shared } from "../utils/geometry";
import { Pop } from "./Pop";

const FLAT = { w: 0.71, h: 0.406 };
const WIDE = { w: 1.12, h: 0.472 };
/** Curvature of the ultrawide: depth gained per metre squared off-centre. */
const CURVE = 0.36;

interface Placement {
  slot: number;
  x: number;
  z: number;
  yaw: number;
}

const ARRANGE: Record<MonitorId, Placement[]> = {
  single: [{ slot: 0, x: 0, z: 0, yaw: 0 }],
  dual: [
    { slot: 0, x: -0.366, z: 0, yaw: 0.15 },
    { slot: 1, x: 0.366, z: 0, yaw: -0.15 },
  ],
  ultrawide: [{ slot: 0, x: 0, z: 0, yaw: 0 }],
  triple: [
    { slot: 0, x: 0, z: -0.03, yaw: 0 },
    { slot: 1, x: -0.696, z: 0.1, yaw: 0.38 },
    { slot: 2, x: 0.696, z: 0.1, yaw: -0.38 },
  ],
};

const Y = 1.222;
const Z = DESK.z - 0.2;

function curvedPanel(w: number, h: number, inset: number): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(w - inset * 2, h - inset * 2, 40, 1);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) position.setZ(i, position.getX(i) ** 2 * CURVE);
  geometry.computeVertexNormals();
  return geometry;
}

function bodyGeometry(wide: boolean): THREE.BufferGeometry {
  return shared(`display-body-${wide}`, () => {
    const size = wide ? WIDE : FLAT;
    const bend = (v: THREE.Vector3) => {
      if (wide) v.z += v.x ** 2 * CURVE;
    };
    return [
      cushion(size.w, size.h, 0.02, 0.009, bend, [0, 0, -0.011], [0, 0, 0], [24, 8, 4]),
      cushion(size.w * 0.62, size.h * 0.6, 0.036, 0.016, bend, [0, 0, -0.032], [0, 0, 0], [16, 8, 4]),
    ];
  });
}

function screenGeometry(wide: boolean): THREE.BufferGeometry {
  return shared(`display-screen-${wide}`, () =>
    wide ? curvedPanel(WIDE.w, WIDE.h, 0.008) : new THREE.PlaneGeometry(FLAT.w - 0.014, FLAT.h - 0.014),
  );
}

export function prebuildDisplays(): void {
  for (const wide of [true, false]) {
    bodyGeometry(wide);
    screenGeometry(wide);
  }
}

function Display({ placement, wide }: { placement: Placement; wide: boolean }) {
  const screen = useSetup((state) => state.config.screen);
  const theme = useSetup((state) => state.config.theme);
  const m = mats();
  const size = wide ? WIDE : FLAT;
  const key = wide ? "wide" : "flat";

  const content = useMemo(
    () => new ScreenTexture(wide ? 1360 : 1024, 576, placement.slot),
    [wide, placement.slot],
  );

  useEffect(() => content.show(screen, THEMES[theme]), [content, screen, theme]);
  useEffect(() => () => content.dispose(), [content]);

  useFrame((_, dt) => {
    const power = powerOf("monitor");
    // Side displays wake a beat after the main one.
    const delayed = THREE.MathUtils.clamp(power * (1 + placement.slot * 0.22) - placement.slot * 0.22, 0, 1);
    content.drive(delayed, (0.35 + 0.75 * live.sliders.monitor) * (1 - rig.dim * 0.55));
    if (power > 0.5) content.tick(dt);
  });

  return (
    <group position={[placement.x, Y, Z + placement.z]} rotation={[0, placement.yaw, 0]}>
      <mesh
        geometry={bodyGeometry(wide)}
        material={m.metalBlack}
        castShadow
      />
      <mesh
        geometry={screenGeometry(wide)}
        material={content.material}
        position={[0, 0.001, 0.0014]}
      />
      {/* Chin, indicator and stand. */}
      <mesh
        geometry={shared(`display-stand-${key}`, () => [
          rbox(0.05, Y - DESK.shelf - 0.02, 0.03, 0.008, [0, -(Y - DESK.shelf) / 2 + 0.01, -0.07]),
          cyl(0.05, 0.05, 0.03, [0, 0, -0.062], [Math.PI / 2, 0, 0], 28),
          rbox(0.23, 0.01, 0.17, 0.005, [0, -(Y - DESK.shelf) + 0.006, -0.05], undefined, 3),
        ])}
        material={m.metalDark}
        castShadow
      />
      <mesh
        geometry={shared(`display-ring-${key}`, () => [cyl(0.052, 0.052, 0.006, [0, 0, -0.08], [Math.PI / 2, 0, 0], 28)])}
        material={m.ledDesk}
      />
      <mesh
        geometry={shared(`display-dot-${key}`, () => [rbox(0.016, 0.003, 0.003, 0.001, [size.w / 2 - 0.04, -size.h / 2 + 0.0035, wide ? 0.099 : 0.001])])}
        material={m.powerLed}
      />
    </group>
  );
}

export function Monitors() {
  const monitor = useSetup((state) => state.config.monitor);
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) group.current.position.y = rig.deskLift;
  });
  return (
    <group ref={group}>
      <Pop id={monitor}>
        {ARRANGE[monitor].map((placement) => (
          <Display key={`${monitor}-${placement.slot}`} placement={placement} wide={monitor === "ultrawide"} />
        ))}
      </Pop>
    </group>
  );
}
