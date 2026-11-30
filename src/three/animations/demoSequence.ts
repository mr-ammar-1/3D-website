import gsap from "gsap";
import { BRAND } from "@/data/brand";
import { createDefaultSetup, lightingFor } from "@/data/defaults";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import type { SetupConfig } from "@/types/setup";
import { VIEWS } from "../scene/camera";
import { rig } from "../scene/live";
import { flyTo, jumpTo } from "./cameraTransitions";
import { setPowerInstant } from "./powerSequence";
import { pauseTracked, resumeTracked } from "./tracker";

/** Length of the film in seconds. */
export const DEMO_LENGTH = 29;

let timeline: gsap.core.Timeline | null = null;
/** What the visitor had built, restored when they leave the demo. */
let before: SetupConfig | null = null;

const ui = () => useUi.getState();
const setup = () => useSetup.getState();

function setColor(color: string): void {
  const { config } = setup();
  setup().replace({ ...config, lighting: { ...config.lighting, sync: true, color } });
}

function openingSetup(): SetupConfig {
  return { ...createDefaultSetup(), theme: "minimal", lighting: lightingFor("minimal"), power: false };
}

function build(): gsap.core.Timeline {
  const step = (label: string) => () => ui().patch({ demoStep: label });
  const tl = gsap.timeline({ paused: true, onComplete: () => ui().patch({ demo: "finished", demoStep: "" }) });

  // 1. The whole setup
  tl.add(step("The room"), 0);
  tl.add(() => void flyTo(VIEWS.full, { duration: 4, ease: "sine.inOut", orbit: 0.1 }), 0.05);
  // 2. Around the room
  tl.add(step("Look around"), 4.1);
  tl.add(() => void flyTo(VIEWS.full, { duration: 4.2, ease: "sine.inOut", orbit: -1.0, distance: 0.94 }), 4.1);
  // 3. Minimal to Cyberpunk
  tl.add(step("Cyberpunk"), 6.9);
  tl.add(() => setup().setTheme("cyberpunk"), 6.9);
  // 4. Power on
  tl.add(() => void flyTo(VIEWS.desk, { duration: 2.6, ease: "power2.inOut" }), 8.4);
  tl.add(step("Power on"), 9.6);
  tl.add(() => setup().setPower(true), 9.6);
  // 5. RGB
  tl.add(step("Lighting"), 13.0);
  tl.add(() => setColor("#52d6ff"), 13.0);
  tl.add(() => setColor("#ff4fd0"), 13.9);
  tl.add(() => setColor("#9b7bff"), 14.8);
  // 6. Focus on the case
  tl.add(step("The build"), 15.2);
  tl.add(() => void flyTo(VIEWS.pc, { duration: 1.9 }), 15.2);
  // 7. Open it
  tl.add(step("Open"), 17.1);
  tl.add(() => {
    ui().patch({ pcOpen: true });
    void flyTo(VIEWS.explore, { duration: 2 });
  }, 17.1);
  // 8. Exploded view
  tl.add(step("Exploded view"), 19.3);
  tl.add(() => {
    ui().patch({ exploded: true });
    void flyTo(VIEWS.exploded, { duration: 2.1 });
  }, 19.3);
  tl.add(() => void flyTo(VIEWS.exploded, { duration: 2, orbit: 0.22, ease: "sine.inOut" }), 21.4);
  // 9. Back together
  tl.add(step("Assemble"), 23.2);
  tl.add(() => {
    ui().patch({ exploded: false });
    void flyTo(VIEWS.explore, { duration: 1.7 });
  }, 23.2);
  tl.add(step("Your setup"), 25.0);
  tl.add(() => {
    ui().patch({ pcOpen: false });
    void flyTo(VIEWS.full, { duration: 2.1, orbit: -0.32 });
  }, 25.0);
  // 10. Closing angle
  tl.add(step(BRAND), 27.1);
  tl.add(() => void flyTo(VIEWS.showcase, { duration: 1.9, ease: "sine.inOut", distance: 0.96 }), 27.1);
  tl.set({}, {}, DEMO_LENGTH);
  return tl;
}

/** Puts the scene at the demo's first frame, whatever came before. */
function rewind(): void {
  timeline?.kill();
  // Finish anything in flight so old motion cannot leak into the new run.
  gsap.killTweensOf(rig);
  Object.assign(rig, { present: 0, panel: 0, explode: 0, dim: 0, attract: 0, surge: 0, fovKick: 0, intro: 1 });
  ui().patch({
    mode: "studio",
    overlay: null,
    selected: null,
    hovered: null,
    pcOpen: false,
    exploded: false,
    pcPart: null,
    sheetOpen: false,
    preset: null,
    demo: "playing",
    demoStep: "",
  });
  setup().replace(openingSetup());
  setPowerInstant(false);
  gsap.killTweensOf(rig, "attract,present,panel,dim,explode");
  Object.assign(rig, { present: 0, panel: 0, explode: 0, dim: 0, attract: 0 });
}

export function startDemo(): void {
  if (ui().demo === "idle") before = structuredClone(setup().config);
  rewind();
  // Two frames let the interface clear before the opening shot is framed.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      jumpTo(VIEWS.full, { orbit: 0.42, distance: 1.1 });
      timeline = build();
      timeline.play(0);
    }),
  );
}

export function pauseDemo(): void {
  if (ui().demo !== "playing") return;
  timeline?.pause();
  pauseTracked();
  ui().patch({ demo: "paused" });
}

export function resumeDemo(): void {
  if (ui().demo !== "paused") return;
  timeline?.resume();
  resumeTracked();
  ui().patch({ demo: "playing" });
}

/** Leaves the demo and gives the visitor their own setup back. */
export function exitDemo(): void {
  if (ui().demo === "idle") return;
  timeline?.kill();
  timeline = null;
  resumeTracked();
  ui().patch({ demo: "idle", demoStep: "", pcOpen: false, exploded: false, pcPart: null, preset: "full" });
  if (before) setup().replace(before);
  before = null;
  requestAnimationFrame(() => requestAnimationFrame(() => void flyTo(VIEWS.full, { duration: 1.8 })));
}

/** 0-1 position in the film. */
export const demoProgress = (): number => timeline?.progress() ?? 0;
