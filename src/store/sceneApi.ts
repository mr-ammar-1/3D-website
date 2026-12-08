import type { ThemeDef } from "@/data/themes";
import type { CameraPreset, CaseId, ComponentId, PcPartId, ScreenId } from "@/types/setup";
import type { CameraBookmark } from "./uiStore";

/**
 * The seam between the interface and the 3D scene. The interface never imports
 * three.js: it calls these, and the lazily loaded scene registers the real
 * implementations once it arrives.
 */
export type Shot =
  | { kind: "view"; name: "landing" | "full" | "showcase" | "explore" | "exploded" }
  | { kind: "preset"; preset: CameraPreset }
  | { kind: "focus"; id: ComponentId }
  | { kind: "part"; part: PcPartId; pcCase: CaseId; exploded: boolean }
  | { kind: "bookmark"; bookmark: CameraBookmark };

export interface SceneApi {
  fly: (shot: Shot, duration: number) => void;
  startDemo: () => void;
  pauseDemo: () => void;
  resumeDemo: () => void;
  exitDemo: () => void;
  /** 0-1 position in the film. */
  demoProgress: () => number;
  screenshot: () => Promise<void>;
  paintScreen: (canvas: HTMLCanvasElement, screen: ScreenId, theme: ThemeDef) => void;
  captureCamera: () => CameraBookmark | null;
  triggerKeyRipple: (intensity?: number) => void;
}

let api: SceneApi | null = null;
/** A demo asked for before the scene finished loading. */
let demoWaiting = false;

export function registerScene(implementation: SceneApi): () => void {
  api = implementation;
  return () => {
    if (api === implementation) api = null;
  };
}

/** Called by the scene once it has drawn. */
export function flushPending(): boolean {
  if (!demoWaiting) return false;
  demoWaiting = false;
  api?.startDemo();
  return true;
}

export const scene = {
  fly: (shot: Shot, duration: number) => api?.fly(shot, duration),
  startDemo: () => {
    if (api) api.startDemo();
    else demoWaiting = true;
  },
  pauseDemo: () => api?.pauseDemo(),
  resumeDemo: () => api?.resumeDemo(),
  exitDemo: () => api?.exitDemo(),
  demoProgress: () => api?.demoProgress() ?? 0,
  screenshot: () => api?.screenshot(),
  paintScreen: (canvas: HTMLCanvasElement, screen: ScreenId, theme: ThemeDef) => api?.paintScreen(canvas, screen, theme),
  captureCamera: (): CameraBookmark | null => api?.captureCamera() ?? null,
  triggerKeyRipple: (intensity = 1) => api?.triggerKeyRipple(intensity),
};

/** Space covered by interface panels, in CSS pixels. Read by the camera. */
export const insets = { left: 0, right: 0, top: 0, bottom: 0 };
