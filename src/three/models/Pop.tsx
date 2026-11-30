import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import type * as THREE from "three";
import { motionScale } from "../utils/motion";

/**
 * Gives swapped hardware a short settle instead of a hard cut. The first mount
 * is left alone so the room does not bounce on load.
 */
export function Pop({ id, children, drop = 0.05 }: { id: string; children: ReactNode; drop?: number }) {
  const group = useRef<THREE.Group>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const object = group.current;
    if (!object) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const duration = 0.6 * motionScale();
    const tween = gsap.fromTo(object.position, { y: drop }, { y: 0, duration, ease: "power3.out" });
    const scale = gsap.fromTo(object.scale, { x: 0.9, y: 0.9, z: 0.9 }, { x: 1, y: 1, z: 1, duration, ease: "back.out(1.6)" });
    return () => {
      tween.kill();
      scale.kill();
      object.position.y = 0;
      object.scale.setScalar(1);
    };
  }, [id, drop]);

  return <group ref={group}>{children}</group>;
}
