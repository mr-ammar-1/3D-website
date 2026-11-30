import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mats } from "../materials/library";
import { fans } from "../scene/live";
import { at, box, cyl, extrude, roundedRect, shared, torus, type V3 } from "../utils/geometry";

const SIZE = 0.12;
const THICK = 0.025;

function frame() {
  const shape = roundedRect(SIZE, SIZE, 0.014);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.0555, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const parts: THREE.BufferGeometry[] = [extrude(shape, THICK - 0.004, 0.002, [0, 0, -THICK / 2 + 0.002], undefined, 28)];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    parts.push(at(box(0.04, 0.004, 0.003), [Math.cos(a) * 0.037, Math.sin(a) * 0.037, -THICK / 2 + 0.003], [0, 0, a]));
  }
  return parts;
}

export const rotorGeometry = (blades = 9) =>
  shared(`rotor-${blades}`, () => {
    const parts: THREE.BufferGeometry[] = [cyl(0.019, 0.021, 0.018, undefined, [Math.PI / 2, 0, 0], 28)];
    for (let i = 0; i < blades; i++) {
      const blade = at(box(0.036, 0.0016, 0.026), [0.035, 0, 0], [0.72, 0, 0.12]);
      parts.push(at(blade, [0, 0, 0], [0, 0, (i / blades) * Math.PI * 2]));
    }
    return parts;
  });

/** Registers an object with the shared fan loop. */
export function useSpin(speed: number) {
  const ref = useRef<THREE.Mesh>(null);
  useEffect(() => {
    const object = ref.current;
    if (!object) return;
    fans.set(object, speed);
    return () => {
      fans.delete(object);
    };
  }, [speed]);
  return ref;
}

export function Fan({ position, rotation, speed = 1 }: { position: V3; rotation?: V3; speed?: number }) {
  const rotor = useSpin(speed);
  const m = mats();
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={shared("fan-frame", frame)} material={m.fanFrame} castShadow />
      <mesh
        geometry={shared("fan-ring", () => [
          torus(0.0572, 0.0021, [0, 0, THICK / 2], undefined, 56, Math.PI * 2, 8),
          torus(0.0572, 0.0016, [0, 0, -THICK / 2], undefined, 48, Math.PI * 2, 6),
        ])}
        material={m.ledPc}
      />
      <mesh ref={rotor} geometry={rotorGeometry()} material={m.fanBlade} />
      <mesh geometry={shared("fan-cap", () => [cyl(0.015, 0.015, 0.002, [0, 0, 0.0095], [Math.PI / 2, 0, 0], 28)])} material={m.fanFrame} />
    </group>
  );
}
