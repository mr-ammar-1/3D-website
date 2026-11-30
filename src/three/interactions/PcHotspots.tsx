import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { PC_PARTS } from "@/data/components";
import { selectPart } from "@/store/actions";
import { useUi } from "@/store/uiStore";
import type { PcPartId } from "@/types/setup";
import { applyExplode } from "../animations/explodedView";
import { PART_BOXES } from "../scene/anchors";
import { Brackets } from "./Interactive";

/** Marker offset from each part's centre, so labels sit on visible faces. */
const PIN: Record<PcPartId, [number, number, number]> = {
  motherboard: [-0.02, -0.012, 0.1],
  cooler: [-0.04, 0.02, -0.02],
  gpu: [-0.03, 0.05, -0.09],
  ram: [-0.03, 0.04, 0.01],
  psu: [-0.08, 0.034, 0.055],
  storage: [-0.055, 0.036, 0.05],
  fans: [-0.05, 0.06, 0.02],
  radiator: [-0.06, 0.02, 0.06],
};

function Follow({ id, children }: { id: PcPartId; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) applyExplode(ref.current, id);
  });
  return <group ref={ref}>{children}</group>;
}

/** Clickable markers on the real parts; labels expand in the exploded view. */
export function PcHotspots() {
  const open = useUi((state) => state.pcOpen);
  const exploded = useUi((state) => state.exploded);
  const active = useUi((state) => state.pcPart);
  const capturing = useUi((state) => state.capturing);
  const demo = useUi((state) => state.demo !== "idle");
  if (!open) return null;

  return (
    <>
      {PC_PARTS.map(({ id, name }) => {
        const { center, size } = PART_BOXES[id];
        const pin = PIN[id];
        return (
          <Follow key={id} id={id}>
            <group position={center}>
              <Brackets size={size} strength={active === id ? 0.95 : 0} />
            </group>
            {!capturing && (
              <Html
                position={[center[0] + pin[0], center[1] + pin[1], center[2] + pin[2]]}
                zIndexRange={[9, 0]}
                className="hotspot-anchor"
              >
                <button
                  type="button"
                  className="hotspot"
                  data-active={active === id}
                  data-labelled={exploded || active === id}
                  disabled={demo}
                  aria-label={`${name} details`}
                  aria-pressed={active === id}
                  onClick={() => selectPart(active === id ? null : id)}
                >
                  <span className="hotspot-dot" />
                  <span className="hotspot-label">{name}</span>
                </button>
              </Html>
            )}
          </Follow>
        );
      })}
    </>
  );
}
