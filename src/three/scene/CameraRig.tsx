import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useUi } from "@/store/uiStore";
import { isFlying, jumpTo, stopFlight } from "../animations/cameraTransitions";
import { prefersReducedMotion } from "../utils/motion";
import { cameraState, FOV, VIEWS } from "./camera";
import { rig } from "./live";

const drift = new THREE.Vector3();

/** Owns orbit controls, panel-aware framing and the idle drift. */
export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);
  const mode = useUi((state) => state.mode);
  const demo = useUi((state) => state.demo);
  const pcOpen = useUi((state) => state.pcOpen);
  const autoOrbit = useUi((state) => state.autoOrbit);
  const pointer = useRef({ x: 0, y: 0 });
  const applied = useRef(new THREE.Vector3());

  useEffect(() => {
    const instance = controls.current;
    if (!instance || !(camera instanceof THREE.PerspectiveCamera)) return;
    cameraState.camera = camera;
    cameraState.controls = instance;
    return () => {
      stopFlight();
      cameraState.camera = null;
      cameraState.controls = null;
    };
  }, [camera]);

  useEffect(() => {
    cameraState.size = { width: size.width, height: size.height };
  }, [size]);

  // First framing, once the canvas knows its size.
  useEffect(() => {
    jumpTo(VIEWS.landing, { distance: prefersReducedMotion() ? 1 : 1.12, orbit: prefersReducedMotion() ? 0 : 0.16 });
  }, []);

  // Any direct input takes over from a camera transition.
  useEffect(() => {
    const element = gl.domElement;
    const interrupt = () => {
      if (useUi.getState().demo === "idle" && useUi.getState().mode !== "discover") {
        stopFlight();
        if (useUi.getState().preset) useUi.getState().patch({ preset: null });
      }
    };
    const track = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    element.addEventListener("wheel", interrupt, { passive: true });
    const drag = { x: 0, y: 0, down: false };
    const down = (event: PointerEvent) => Object.assign(drag, { x: event.clientX, y: event.clientY, down: true });
    const move = (event: PointerEvent) => {
      if (drag.down && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) {
        drag.down = false;
        interrupt();
      }
    };
    const up = () => (drag.down = false);
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointermove", track);
    return () => {
      element.removeEventListener("wheel", interrupt);
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointermove", track);
    };
  }, [gl]);

  useFrame(({ camera: view, clock }, dt) => {
    if (!(view instanceof THREE.PerspectiveCamera)) return;
    const { insets, shift } = cameraState;
    const { capturing } = useUi.getState();
    const k = 1 - Math.exp(-dt * 4);
    const goalX = capturing ? 0 : (insets.right - insets.left) / 2;
    const goalY = capturing ? 0 : (insets.bottom - insets.top) / 2;
    shift.x += (goalX - shift.x) * (capturing ? 1 : k);
    shift.y += (goalY - shift.y) * (capturing ? 1 : k);
    view.fov = FOV + rig.fovKick;
    view.setViewOffset(size.width, size.height, Math.round(shift.x * 10) / 10, Math.round(shift.y * 10) / 10, size.width, size.height);

    // Slow drift on the landing and showcase screens.
    const ui = useUi.getState();
    const still = prefersReducedMotion() || isFlying() || ui.demo !== "idle" || capturing;
    const instance = controls.current;
    if (!instance) return;
    if (ui.mode === "discover" && !still) {
      const t = clock.elapsedTime;
      drift.set(
        Math.sin(t * 0.16) * 0.3 + pointer.current.x * 0.16,
        Math.sin(t * 0.21) * 0.06 - pointer.current.y * 0.06,
        Math.cos(t * 0.13) * 0.12,
      );
      const step = 1 - Math.exp(-dt * 1.1);
      view.position.sub(applied.current);
      applied.current.lerp(drift, step);
      view.position.add(applied.current);
      view.lookAt(instance.target);
    } else if (applied.current.lengthSq() > 0) {
      applied.current.set(0, 0, 0);
    }
  }, -1);

  const portrait = size.width / size.height < 1.4;
  const locked = mode === "discover" || demo !== "idle";
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableRotate={!locked}
      enableZoom={!locked}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      minDistance={0.55}
      maxDistance={portrait ? 13.5 : 10}
      minPolarAngle={0.55}
      maxPolarAngle={1.53}
      minAzimuthAngle={pcOpen ? -1.9 : -1.3}
      maxAzimuthAngle={pcOpen ? 1.6 : 1.3}
      autoRotate={autoOrbit && !locked && !isFlying()}
      autoRotateSpeed={0.65}
    />
  );
}
