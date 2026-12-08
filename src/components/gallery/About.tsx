"use client";

import { useUi } from "@/store/uiStore";
import type { QualitySetting } from "@/types/setup";
import { Dialog } from "../ui/Dialog";
import { Segmented } from "../ui/controls";

const KEYS: [string, string][] = [
  ["Drag", "Orbit the room"],
  ["Scroll or pinch", "Zoom"],
  ["Click an object", "Look closer"],
  ["1 2 3 4", "Camera views"],
  ["0", "Reset the camera"],
  ["P", "Power on or off"],
  ["O", "Turntable auto-orbit"],
  ["M", "Room soundscape"],
  ["R", "Randomize setup"],
  ["Ctrl / Cmd + Z", "Undo or redo"],
  ["Type any letter", "Keyboard switch ripple"],
  ["Esc", "Step back"],
];

const QUALITY: { id: QualitySetting; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "high", label: "High" },
  { id: "balanced", label: "Balanced" },
  { id: "performance", label: "Fast" },
];

export function About() {
  const quality = useUi((state) => state.quality);
  const patch = useUi((state) => state.patch);
  return (
    <Dialog title="About Duskvora" intro="Your personal space. Your rules. Create a setup that feels like yours.">
      <div className="grid gap-8">
        <p className="max-w-[60ch] text-[15px] leading-relaxed text-ink/80">
          Every object here is modelled in code and drawn live in your browser. Themes change the lights, surfaces and reflections together, and the PC comes apart into the same pieces it was built from.
        </p>
        <section>
          <h3 className="pb-2 text-[15px] font-medium">Controls</h3>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {KEYS.map(([key, action]) => (
              <div key={key} className="flex justify-between border-b border-white/7 py-2.5 text-[14px]">
                <dt>{key}</dt>
                <dd className="text-muted">{action}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3 className="pb-3 text-[15px] font-medium">Render quality</h3>
          <Segmented label="Render quality" value={quality} options={QUALITY} onChange={(value) => patch({ quality: value })} />
          <p className="pt-2 text-[13px] text-muted">Auto lowers detail when the frame rate drops. Choose High when recording.</p>
        </section>
      </div>
    </Dialog>
  );
}
