"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import { selectTier, useUi } from "@/store/uiStore";
import type { QualityTier } from "@/types/setup";
import { flyTo, stopFlight } from "@/three/animations/cameraTransitions";
import { killTracked } from "@/three/animations/tracker";
import { Targets } from "@/three/interactions/Interactive";
import { registerCanvas } from "@/three/interactions/screenshot";
import { disposeMaterials, mats } from "@/three/materials/library";
import { disposeBoot } from "@/three/materials/screens";
import { disposeTextures } from "@/three/materials/textures";
import { disposeViews } from "@/three/materials/views";
import { Accessories } from "@/three/models/Accessories";
import { Chair } from "@/three/models/Chair";
import { Desk } from "@/three/models/Desk";
import { Keyboard } from "@/three/models/Keyboard";
import { Monitors } from "@/three/models/Monitors";
import { PCCase } from "@/three/models/PCCase";
import { Room } from "@/three/models/Room";
import { cameraState, FOV, VIEWS } from "@/three/scene/camera";
import { CameraRig } from "@/three/scene/CameraRig";
import { Director } from "@/three/scene/Director";
import { DirectRender, Effects } from "@/three/scene/Effects";
import { fans, live, rig } from "@/three/scene/live";
import { SceneBridge } from "@/three/scene/SceneBridge";
import { disposeGeometries } from "@/three/utils/geometry";
import { motionScale } from "@/three/utils/motion";

/** Render scale ranges. High supersamples on 1x displays, where thin light lines would alias. */
const DPR: Record<QualityTier, [number, number]> = { high: [1.5, 1.75], balanced: [1.15, 1.35], performance: [1, 1] };
const LOWER: Record<QualityTier, QualityTier> = { high: "balanced", balanced: "performance", performance: "performance" };

function startingTier(): QualityTier {
  const cores = navigator.hardwareConcurrency ?? 4;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch) return cores >= 6 ? "balanced" : "performance";
  return cores >= 6 ? "high" : "balanced";
}

/** Reveals the room once it has actually drawn, and wires canvas services. */
function Lifecycle({ onDpr }: { onDpr: (dpr: number | null) => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const drawn = useRef(0);

  useEffect(() => registerCanvas(gl.domElement, onDpr), [gl, onDpr]);

  // Development-only handle for inspecting live scene state.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    Object.assign(window, { __nexus: { useSetup, useUi, rig, live, fans, cameraState, mats, gl, scene } });
  }, [gl, scene]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      useUi.getState().notify("The graphics context was lost. Restoring it", "error");
    };
    const restored = () => useUi.getState().notify("Graphics restored");
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl]);

  // Everything the scene builds is shared, so it is released in one place.
  useEffect(
    () => () => {
      stopFlight();
      killTracked();
      disposeGeometries();
      disposeMaterials();
      disposeTextures();
      disposeViews();
      disposeBoot();
    },
    [],
  );

  useFrame(() => {
    if (drawn.current > 3) return;
    drawn.current += 1;
    if (drawn.current !== 3) return;
    useUi.getState().patch({ sceneReady: true });
    const s = motionScale();
    gsap.to(rig, { intro: 1, duration: 2.2 * s, ease: "power2.out" });
    if (useUi.getState().mode === "discover") void flyTo(VIEWS.landing, { duration: 3.4, ease: "power2.out" });
  });

  return null;
}

export default function SceneCanvas() {
  const tier = useUi(selectTier);
  const mode = useUi((state) => state.mode);
  const [hidden, setHidden] = useState(false);
  const [captureDpr, setCaptureDpr] = useState<number | null>(null);

  useEffect(() => {
    useUi.getState().patch({ autoTier: startingTier() });
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const onDecline = useCallback(() => {
    const { autoTier, patch, capturing } = useUi.getState();
    if (!capturing) patch({ autoTier: LOWER[autoTier] });
  }, []);

  return (
    <Canvas
      className="scene-canvas"
      shadows={{ type: THREE.PCFShadowMap }}
      frameloop={hidden ? "never" : "always"}
      dpr={captureDpr ?? DPR[tier]}
      camera={{ fov: FOV, near: 0.06, far: 40, position: [1.55, 1.52, 3.55] }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      scene={{ background: new THREE.Color("#050508") }}
      style={{ touchAction: mode === "discover" ? "pan-y" : "none" }}
      onPointerMissed={() => useUi.getState().patch({ hovered: null })}
      aria-label="Interactive 3D room. Drag to orbit, scroll or pinch to zoom, select objects to inspect them."
      role="application"
    >
      <Suspense fallback={null}>
        <PerformanceMonitor bounds={() => [34, 58]} flipflops={3} onDecline={onDecline} ms={400} iterations={12}>
          <SceneBridge />
          <CameraRig />
          <Director />
          <Room />
          <Desk />
          <Monitors />
          <Keyboard />
          <Chair />
          <PCCase />
          <Accessories />
          <Targets />
          {tier === "performance" ? <DirectRender /> : <Effects key={tier} samples={tier === "high" ? 4 : 2} />}
          <Lifecycle onDpr={setCaptureDpr} />
        </PerformanceMonitor>
      </Suspense>
    </Canvas>
  );
}
