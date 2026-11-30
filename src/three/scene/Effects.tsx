import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { rig } from "./live";
import { registerRenderer } from "../interactions/screenshot";

const BLOOM = 0.42;

/** One restrained bloom pass over an HDR, multisampled target. */
export function Effects({ samples }: { samples: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const pipeline = useMemo(() => {
    // Packed HDR halves the bandwidth of every pass where the GPU can render to it.
    const packed = gl.extensions.has("EXT_color_buffer_float");
    const target = new THREE.WebGLRenderTarget(1, 1, {
      samples,
      type: packed ? THREE.UnsignedInt101111Type : THREE.HalfFloatType,
      format: packed ? THREE.RGBFormat : THREE.RGBAFormat,
    });
    const instance = new EffectComposer(gl, target);
    instance.addPass(new RenderPass(scene, camera));
    const glow = new UnrealBloomPass(new THREE.Vector2(1, 1), BLOOM, 0.6, 1);
    instance.addPass(glow);
    instance.addPass(new OutputPass());
    return { instance, glow };
  }, [gl, scene, camera, samples]);
  const current = useRef(pipeline);

  useEffect(() => {
    current.current = pipeline;
    const composer = pipeline.instance;
    const unregister = registerRenderer(() => composer.render());
    return () => {
      unregister();
      composer.passes.forEach((pass) => pass.dispose());
      composer.dispose();
    };
  }, [pipeline]);

  useEffect(() => {
    pipeline.instance.setPixelRatio(dpr);
    pipeline.instance.setSize(size.width, size.height);
    // Bloom is a blur; half resolution looks the same at a quarter of the cost.
    pipeline.glow.setSize((size.width * dpr) / 2, (size.height * dpr) / 2);
  }, [pipeline, dpr, size]);

  useFrame((_, dt) => {
    const { instance, glow } = current.current;
    // Close-ups fill the frame with emitters, so the glow backs off.
    glow.strength = BLOOM * (1 - rig.dim * 0.5);
    instance.render(dt);
  }, 1);
  return null;
}

/** Keeps screenshot export working when effects are turned off. */
export function DirectRender() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => registerRenderer(() => gl.render(scene, camera)), [gl, scene, camera]);
  return null;
}
