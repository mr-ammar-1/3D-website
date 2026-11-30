import { registerScene, type Shot } from "@/store/sceneApi";
import { flyTo } from "../animations/cameraTransitions";
import { demoProgress, exitDemo, pauseDemo, resumeDemo, startDemo } from "../animations/demoSequence";
import { paintScreen } from "../materials/screens";
import { FOCUS_VIEWS, partView, PRESET_VIEWS, VIEWS, type View } from "../scene/camera";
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
  }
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
  });
