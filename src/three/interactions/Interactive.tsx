import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { COMPONENT_INFO } from "@/data/components";
import { focusComponent } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import type { ComponentId } from "@/types/setup";
import { mats } from "../materials/library";
import { rig } from "../scene/live";
import { HIT_BOXES, monitorBox, type HitBox } from "../scene/anchors";
import { box, shared } from "../utils/geometry";

type V3 = [number, number, number];

/** Corner marks around a volume. */
function bracketGeometry(size: V3): THREE.BufferGeometry {
  const key = `bracket-${size.map((n) => n.toFixed(3)).join("-")}`;
  return shared(key, () => {
    const [x, y, z] = size.map((n) => n / 2 + 0.012) as V3;
    const reach = Math.min(0.09, Math.min(...size) * 0.42);
    const t = Math.max(0.0016, Math.min(0.004, Math.max(...size) * 0.0032));
    const parts: THREE.BufferGeometry[] = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      parts.push(
        box(reach, t, t, [sx * (x - reach / 2), sy * y, sz * z]),
        box(t, reach, t, [sx * x, sy * (y - reach / 2), sz * z]),
        box(t, t, reach, [sx * x, sy * y, sz * (z - reach / 2)]),
      );
    }
    return parts;
  });
}

/** Selection marks. Eases opacity and settles inward when it appears. */
export function Brackets({ size, strength }: { size: V3; strength: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(() => mats().bracket.clone(), []);
  const handle = useRef(material);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }, dt) => {
    const { capturing } = useUi.getState();
    const goal = capturing ? 0 : strength;
    const mat = handle.current;
    mat.opacity = capturing ? 0 : THREE.MathUtils.damp(mat.opacity, goal, 10, dt);
    if (!mesh.current) return;
    mesh.current.visible = mat.opacity > 0.01;
    const pulse = strength > 0.7 ? Math.sin(clock.elapsedTime * 2.4) * 0.004 : 0;
    mesh.current.scale.setScalar(1 + (1 - Math.min(1, mat.opacity / Math.max(0.01, strength || 1))) * 0.06 + pulse);
  });
  return <mesh ref={mesh} geometry={bracketGeometry(size)} material={material} renderOrder={20} />;
}

/** One clickable volume with its hover and selection feedback. */
export function Target({ id, hit, label = true, deskBound = false }: { id: ComponentId; hit: HitBox; label?: boolean; deskBound?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const selected = useUi((state) => state.selected === id && !state.pcOpen);
  const hovered = useUi((state) => state.hovered === id);
  const enabled = useUi((state) => state.mode === "studio" && state.demo === "idle" && !state.pcOpen && !state.overlay);
  const showLabel = label && hovered && !selected && enabled;

  useFrame(() => {
    if (group.current && deskBound) {
      group.current.position.y = hit.center[1] + rig.deskLift;
    }
  });

  const handlers = enabled
    ? {
        onClick: (event: ThreeEvent<MouseEvent>) => {
          // A drag that ends on an object is navigation, not a click.
          if (event.delta > 6) return;
          event.stopPropagation();
          focusComponent(id);
        },
        onPointerOver: (event: ThreeEvent<PointerEvent>) => {
          if (event.pointerType === "touch") return;
          event.stopPropagation();
          useUi.getState().patch({ hovered: id });
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          if (useUi.getState().hovered === id) useUi.getState().patch({ hovered: null });
          document.body.style.cursor = "";
        },
      }
    : {};

  useEffect(() => {
    if (!enabled) document.body.style.cursor = "";
  }, [enabled]);

  return (
    <group ref={group} position={hit.center} rotation={[0, hit.yaw ?? 0, 0]}>
      <mesh material={mats().proxy} {...handlers}>
        <boxGeometry args={hit.size} />
      </mesh>
      <Brackets size={hit.size} strength={selected ? 0.95 : hovered && enabled ? 0.5 : 0} />
      {showLabel && (
        <Html position={[0, hit.size[1] / 2 + 0.05, 0]} center zIndexRange={[8, 0]} className="scene-tip-anchor">
          <span className="scene-tip">{COMPONENT_INFO[id].name}</span>
        </Html>
      )}
    </group>
  );
}

const ACCESSORY_TARGETS: ComponentId[] = ["headphones", "microphone", "speakers", "streamDeck", "clock", "plant", "lamp", "decor"];
const DESK_BOUND_IDS = new Set<ComponentId>(["desk", "monitor", "keyboard", "headphones", "microphone", "speakers", "streamDeck", "clock", "lamp"]);

export function Targets() {
  const monitor = useSetup((state) => state.config.monitor);
  const accessories = useSetup((state) => state.config.accessories);
  const box = useMemo(() => monitorBox(monitor), [monitor]);
  return (
    <group>
      <Target id="monitor" hit={box} deskBound />
      {(["desk", "keyboard", "chair"] as const).map((id) =>
        HIT_BOXES[id]?.map((hit, i) => <Target key={`${id}-${i}`} id={id} hit={hit} label={i === 0} deskBound={DESK_BOUND_IDS.has(id)} />),
      )}
      {ACCESSORY_TARGETS.filter((id) => accessories[id as keyof typeof accessories]).map((id) =>
        HIT_BOXES[id]?.map((hit, i) => <Target key={`${id}-${i}`} id={id} hit={hit} label={i === 0} deskBound={DESK_BOUND_IDS.has(id) || (id === "plant" && i === 1)} />),
      )}
    </group>
  );
}
