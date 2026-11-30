"use client";

import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import { selectTier, useUi } from "@/store/uiStore";
import type { QualityTier } from "@/types/setup";
import { flushPending } from "@/store/sceneApi";
import { flyTo, jumpTo, stopFlight } from "@/three/animations/cameraTransitions";
import { killTracked } from "@/three/animations/tracker";
import { Targets } from "@/three/interactions/Interactive";
import { bindScene } from "@/three/interactions/sceneBinding";
import { registerCanvas } from "@/three/interactions/screenshot";
import { disposeMaterials, mats } from "@/three/materials/library";
import { disposeBoot } from "@/three/materials/screens";
import { disposeTextures } from "@/three/materials/textures";
import { disposeViews } from "@/three/materials/views";
import { Accessories } from "@/three/models/Accessories";
import { Chair, ChairWarmup } from "@/three/models/Chair";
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
import { disposeEnvironments } from "@/three/scene/createEnvironment";
import { SceneBridge } from "@/three/scene/SceneBridge";
import { warmScene } from "@/three/scene/warmup";
import { disposeGeometries } from "@/three/utils/geometry";
import { motionScale } from "@/three/utils/motion";

/** Render scale range and pixel budget per tier. The budget keeps large screens fast. */
const RESOLUTION: Record<QualityTier, { min: number; max: number; pixels: number }> = {
  high: { min: 1, max: 1.5, pixels: 2.3e6 },
  balanced: { min: 0.9, max: 1.25, pixels: 1.7e6 },
  performance: { min: 0.75, max: 1, pixels: 1.1e6 },
};

function renderScale(tier: QualityTier): number {
  const { min, max, pixels } = RESOLUTION[tier];
  const budget = Math.sqrt(pixels / Math.max(1, window.innerWidth * window.innerHeight));
  // 1x displays are supersampled a little, where thin light lines would alias.
  const wanted = Math.min(max, Math.max(1.25, window.devicePixelRatio));
  return Math.round(Math.max(min, Math.min(wanted, budget)) * 100) / 100;
}

function subscribeResize(notify: () => void): () => void {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
}
const LOWER: Record<QualityTier, QualityTier> = { high: "balanced", balanced: "performance", performance: "performance" };

function startingTier(): QualityTier {
  const cores = navigator.hardwareConcurrency ?? 4;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch) return cores >= 6 ? "balanced" : "performance";
  return cores >= 8 ? "high" : "balanced";
}

/** Reveals the room once it has actually drawn, and wires canvas services. */
function Lifecycle({ onDpr, onWarm }: { onDpr: (dpr: number | null) => void; onWarm: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const drawn = useRef(0);

  useEffect(() => registerCanvas(gl.domElement, onDpr), [gl, onDpr]);

  useEffect(() => bindScene(), []);

  // Rendering is held until this resolves, so the first frame is a complete one.
  useEffect(() => {
    let cancelled = false;
    warmScene(gl, scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) onWarm();
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onWarm]);

  // Development-only handle for inspecting live scene state.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    Object.assign(window, { __scene: { useSetup, useUi, rig, live, fans, cameraState, mats, gl, scene } });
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
      disposeEnvironments();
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
    useUi.getState().patch({ sceneReady: true, loadProgress: 1 });
    const s = motionScale();
    gsap.to(rig, { intro: 1, duration: 2.2 * s, ease: "power2.out" });
    if (flushPending()) return;
    const { mode } = useUi.getState();
    if (mode === "discover") void flyTo(VIEWS.landing, { duration: 3.4, ease: "power2.out" });
    else jumpTo(mode === "studio" ? VIEWS.full : VIEWS.showcase);
  });

  return null;
}

export default function SceneCanvas() {
  const tier = useUi(selectTier);
  const mode = useUi((state) => state.mode);
  const [hidden, setHidden] = useState(false);
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  const ready = useUi((state) => state.sceneReady);
  const readyAt = useRef(Infinity);
  const scale = useSyncExternalStore(subscribeResize, () => renderScale(tier));
  const [captureDpr, setCaptureDpr] = useState<number | null>(null);

  useEffect(() => {
    useUi.getState().patch({ autoTier: startingTier() });
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (ready) readyAt.current = performance.now();
  }, [ready]);

  const onDecline = useCallback(() => {
    const { autoTier, patch, capturing, sceneReady } = useUi.getState();
    // Start-up work (shader compilation, textures) says nothing about steady speed.
    if (!capturing && sceneReady && performance.now() - readyAt.current > 4000) patch({ autoTier: LOWER[autoTier] });
  }, []);

  return (
    <Canvas
      className="scene-canvas"
      shadows={{ type: THREE.PCFShadowMap }}
      frameloop={hidden || !warm ? "never" : "always"}
      dpr={captureDpr ?? scale}
      camera={{ fov: FOV, near: 0.06, far: 40, position: [1.55, 1.52, 3.55] }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      scene={{ background: new THREE.Color("#050508") }}
      style={{ touchAction: mode === "discover" ? "pan-y" : "none" }}
      onPointerMissed={() => useUi.getState().patch({ hovered: null })}
      aria-label="Interactive 3D room. Drag to orbit, scroll or pinch to zoom, select objects to inspect them."
      role="application"
    >
      <Suspense fallback={null}>
        <PerformanceMonitor bounds={() => [42, 58]} onDecline={onDecline} ms={250} iterations={10}>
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
          {!warm && <ChairWarmup />}
          <Lifecycle onDpr={setCaptureDpr} onWarm={onWarm} />
        </PerformanceMonitor>
      </Suspense>
    </Canvas>
  );
}
