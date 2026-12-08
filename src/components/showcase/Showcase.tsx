"use client";

import { Camera, Orbit, Share2, SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { THEMES } from "@/data/themes";
import { enterMode, share, toggleAudio, toggleAutoOrbit } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import { scene } from "@/store/sceneApi";
import { PowerButton, SystemStatus } from "../studio/CameraControls";
import { LightSwatches, useSummaryRows } from "../studio/SetupSummary";

/** The finished setup, with the interface reduced to a caption. */
export function Showcase() {
  const theme = useSetup((state) => state.config.theme);
  const autoOrbit = useUi((state) => state.autoOrbit);
  const audioEnabled = useUi((state) => state.audioEnabled);
  const rows = useSummaryRows().filter(([name]) => !["Theme", "Extras", "Screen", "Weather"].includes(name));
  return (
    <>
      <div className="edge-scrim pointer-events-none absolute inset-0 z-10" />
      <div className="enter-rise pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-5 px-5 pb-6 md:px-10 md:pb-9 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <SystemStatus />
          <h2 className="pt-2 text-[clamp(2.2rem,4.6vw,4.2rem)] leading-none font-semibold tracking-[-0.045em]">{THEMES[theme].label}</h2>
          <dl className="hidden flex-wrap gap-x-7 gap-y-2 pt-5 text-[13px] md:flex">
            {rows.map(([name, value]) => (
              <div key={name}>
                <dt className="text-faint">{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div>
              <dt className="text-faint">Lighting</dt>
              <dd><LightSwatches /></dd>
            </div>
          </dl>
        </div>
        <div className="pointer-events-auto flex flex-none flex-wrap items-center gap-2">
          <PowerButton />
          <button
            type="button"
            className={`btn-ghost !px-4 ${autoOrbit ? "!border-violet/60 !text-violet" : ""}`}
            aria-label="Toggle turntable auto-orbit"
            aria-pressed={autoOrbit}
            onClick={toggleAutoOrbit}
          >
            <Orbit size={17} />
          </button>
          <button
            type="button"
            className={`btn-ghost !px-4 ${audioEnabled ? "!border-violet/60 !text-violet" : ""}`}
            aria-label={audioEnabled ? "Mute audio" : "Enable soundscape"}
            aria-pressed={audioEnabled}
            onClick={toggleAudio}
          >
            {audioEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button type="button" className="btn-ghost !px-4" aria-label="Take screenshot" onClick={() => void scene.screenshot()}><Camera size={17} /></button>
          <button type="button" className="btn-ghost !px-4" aria-label="Share setup" onClick={() => void share()}><Share2 size={17} /></button>
          <button type="button" className="btn-ghost" onClick={() => enterMode("studio")}>
            <SlidersHorizontal size={16} />
            Edit setup
          </button>
        </div>
      </div>
    </>
  );
}
