import * as THREE from "three";
import { THEME_LIST } from "@/data/themes";
import { useUi } from "@/store/uiStore";
import { artwork, deskMat, windowView } from "../materials/views";
import { allTextures } from "../materials/textures";
import { prebuildCases } from "../models/PCCase";
import { prebuildDisplays } from "../models/Monitors";
import { bakeEnvironment } from "./createEnvironment";

/** Hands the main thread back so the loading screen keeps moving. */
const breathe = () => new Promise<void>((done) => setTimeout(done, 0));

const progress = (loadProgress: number) => useUi.getState().patch({ loadProgress });

/**
 * Prepares everything a visitor can reach: each theme's reflections and view,
 * every texture, the hardware variants and all shaders. Done once, behind the
 * loading screen, so nothing stalls later.
 */
export async function warmScene(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): Promise<void> {
  progress(0.55);
  await breathe();

  for (const theme of THEME_LIST) {
    gl.initTexture(windowView(theme.id));
    bakeEnvironment(gl, theme.id);
    await breathe();
  }
  progress(0.7);

  for (const texture of [...allTextures(), artwork("arcs"), artwork("grid"), deskMat()]) gl.initTexture(texture);
  await breathe();
  prebuildCases();
  await breathe();
  prebuildDisplays();
  progress(0.82);
  await breathe();

  // Shaders differ between screen and off-screen output, so compile for the one
  // the effects pipeline renders into.
  const effects = useUi.getState().quality === "performance" || useUi.getState().autoTier === "performance" ? null : new THREE.WebGLRenderTarget(1, 1);
  gl.setRenderTarget(effects);
  const compiled = gl.compileAsync(scene, camera);
  gl.setRenderTarget(null);
  // Some drivers never report completion; the first frame compiles what is left.
  await Promise.race([compiled, new Promise((done) => setTimeout(done, 6000))]);
  effects?.dispose();
  progress(0.96);
}
