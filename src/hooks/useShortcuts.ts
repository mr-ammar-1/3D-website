import { useEffect } from "react";
import { soundscape } from "@/audio/soundscape";
import {
  closePc,
  exitFocus,
  goToPreset,
  randomizeSetup,
  redoSetup,
  resetCamera,
  toggleAudio,
  toggleAutoOrbit,
  togglePower,
  undoSetup,
} from "@/store/actions";
import { useUi } from "@/store/uiStore";
import { scene } from "@/store/sceneApi";
import type { CameraPreset } from "@/types/setup";

const PRESETS: CameraPreset[] = ["full", "desk", "pc", "workspace"];

export function useShortcuts(): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select")) return;
      const ui = useUi.getState();

      if ((event.metaKey || event.ctrlKey) && !event.altKey) {
        const lower = event.key.toLowerCase();
        if (lower === "z") {
          event.preventDefault();
          if (event.shiftKey) redoSetup();
          else undoSetup();
        } else if (lower === "y") {
          event.preventDefault();
          redoSetup();
        }
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "Escape") {
        if (ui.overlay) ui.patch({ overlay: null });
        else if (ui.demo !== "idle") scene.exitDemo();
        else if (ui.pcOpen) closePc();
        else if (ui.selected) exitFocus();
        return;
      }
      if (ui.demo !== "idle") {
        if (event.key === " " && !target?.matches("button")) {
          event.preventDefault();
          if (ui.demo === "playing") scene.pauseDemo();
          else scene.resumeDemo();
        }
        return;
      }
      if (ui.overlay || ui.mode === "discover") return;

      const lower = event.key.toLowerCase();
      if (lower === "m") {
        toggleAudio();
        return;
      }
      if (lower === "o") {
        toggleAutoOrbit();
        return;
      }
      if (ui.mode === "studio") {
        const index = ["1", "2", "3", "4"].indexOf(event.key);
        if (index >= 0) {
          goToPreset(PRESETS[index]);
          return;
        }
        if (event.key === "0") {
          resetCamera();
          return;
        }
        if (lower === "p") {
          togglePower();
          return;
        }
        if (lower === "r") {
          randomizeSetup();
          return;
        }
      }

      // Any regular key triggers a subtle 3D keyboard ripple + switch click.
      if (event.key.length === 1 && !event.repeat) {
        scene.triggerKeyRipple(0.8);
        soundscape.playKeyClick(0.95);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
