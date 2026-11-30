import gsap from "gsap";
import * as THREE from "three";
import { cameraState, fitFactor, type View } from "../scene/camera";
import { prefersReducedMotion } from "../utils/motion";
import { track } from "./tracker";

interface FlyOptions {
  duration?: number;
  ease?: string;
  /** Extra orbit, in radians, added to the destination's heading. */
  orbit?: number;
  /** Multiplies the fitted distance. */
  distance?: number;
}

const offset = new THREE.Vector3();
let current: gsap.core.Tween | null = null;

/** Stops a transition where it is and hands control back to the visitor. */
export function stopFlight(): void {
  if (!current) return;
  current.kill();
  current = null;
  const { controls } = cameraState;
  if (controls) controls.enabled = true;
}

export const isFlying = (): boolean => current !== null;

interface Pose {
  target: THREE.Vector3;
  spherical: THREE.Spherical;
}

function resolve(view: View, { orbit = 0, distance = 1 }: FlyOptions): Pose {
  const target = new THREE.Vector3(...view.target);
  offset.set(...view.position).sub(target);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  spherical.radius *= fitFactor(view.aspect) * distance;
  spherical.theta += orbit;
  return { target, spherical };
}

/**
 * Moves the camera along an arc around a travelling target. Interpolating in
 * spherical space keeps it outside the furniture between any two views.
 */
export function flyTo(view: View, options: FlyOptions = {}): Promise<void> {
  const { camera, controls } = cameraState;
  if (!camera || !controls) return Promise.resolve();
  stopFlight();

  const from: Pose = {
    target: controls.target.clone(),
    spherical: new THREE.Spherical().setFromVector3(offset.copy(camera.position).sub(controls.target)),
  };
  const to = resolve(view, options);
  const progress = { t: 0 };
  const spherical = new THREE.Spherical();

  const apply = () => {
    const { t } = progress;
    controls.target.lerpVectors(from.target, to.target, t);
    spherical.set(
      THREE.MathUtils.lerp(from.spherical.radius, to.spherical.radius, t),
      THREE.MathUtils.lerp(from.spherical.phi, to.spherical.phi, t),
      THREE.MathUtils.lerp(from.spherical.theta, to.spherical.theta, t),
    );
    camera.position.setFromSpherical(spherical).add(controls.target);
    camera.lookAt(controls.target);
  };

  controls.enabled = false;
  const duration = prefersReducedMotion() ? 0.01 : (options.duration ?? 1.8);
  return new Promise((done) => {
    const tween = track(
      gsap.to(progress, {
        t: 1,
        duration,
        ease: options.ease ?? "power3.inOut",
        onUpdate: apply,
        onComplete: () => {
          if (current === tween) {
            current = null;
            controls.enabled = true;
          }
          done();
        },
      }),
    );
    current = tween;
  });
}

export function jumpTo(view: View, options: FlyOptions = {}): void {
  const { camera, controls } = cameraState;
  if (!camera || !controls) return;
  stopFlight();
  const { target, spherical } = resolve(view, options);
  controls.target.copy(target);
  camera.position.setFromSpherical(spherical).add(target);
  camera.lookAt(target);
}
