import { useEffect } from "react";
import { closePc, exitFocus, goToPreset, resetCamera, togglePower } from "@/store/actions";
import { useUi } from "@/store/uiStore";
import { exitDemo, pauseDemo, resumeDemo } from "@/three/animations/demoSequence";
import type { CameraPreset } from "@/types/setup";

const PRESETS: CameraPreset[] = ["full", "desk", "pc", "workspace"];

export function useShortcuts(): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.metaKey || event.ctrlKey || event.altKey || target?.matches("input, textarea, select")) return;
      const ui = useUi.getState();

      if (event.key === "Escape") {
        if (ui.overlay) ui.patch({ overlay: null });
        else if (ui.demo !== "idle") exitDemo();
        else if (ui.pcOpen) closePc();
        else if (ui.selected) exitFocus();
        return;
      }
      if (ui.demo !== "idle") {
        if (event.key === " " && !target?.matches("button")) {
          event.preventDefault();
          if (ui.demo === "playing") pauseDemo();
          else resumeDemo();
        }
        return;
      }
      if (ui.mode !== "studio" || ui.overlay) return;
      const index = ["1", "2", "3", "4"].indexOf(event.key);
      if (index >= 0) goToPreset(PRESETS[index]);
      else if (event.key === "0") resetCamera();
      else if (event.key.toLowerCase() === "p") togglePower();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
