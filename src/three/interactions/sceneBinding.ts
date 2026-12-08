import { registerScene, type Shot } from "@/store/sceneApi";
import { flyTo } from "../animations/cameraTransitions";
import { demoProgress, exitDemo, pauseDemo, resumeDemo, startDemo } from "../animations/demoSequence";
import { paintScreen } from "../materials/screens";
import { triggerKeyRipple } from "../models/Keyboard";
import { cameraState, FOCUS_VIEWS, partView, PRESET_VIEWS, VIEWS, type View } from "../scene/camera";
import { takeScreenshot } from "./screenshot";

function resolve(shot: Shot): View {
  switch (shot.kind) {
    case "view":
      return VIEWS[shot.name];
    case "preset":
      return PRESET_VIEWS[shot.preset];
    case "focus":
      return FOCUS_VIEWS[shot.id];
    case "part":
      return partView(shot.part, shot.pcCase, shot.exploded);
    case "bookmark":
      return { position: shot.bookmark.position, target: shot.bookmark.target, aspect: 1.3 };
  }
}

function captureCamera() {
  const { camera, controls } = cameraState;
  if (!camera || !controls) return null;
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return {
    position: [round(camera.position.x), round(camera.position.y), round(camera.position.z)] as [number, number, number],
    target: [round(controls.target.x), round(controls.target.y), round(controls.target.z)] as [number, number, number],
  };
}

export const bindScene = (): (() => void) =>
  registerScene({
    fly: (shot, duration) => void flyTo(resolve(shot), { duration }),
    startDemo,
    pauseDemo,
    resumeDemo,
    exitDemo,
    demoProgress,
    screenshot: takeScreenshot,
    paintScreen,
    captureCamera,
    triggerKeyRipple,
  });
