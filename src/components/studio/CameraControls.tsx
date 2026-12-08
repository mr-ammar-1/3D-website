"use client";

import { Bookmark, Expand, Laptop, Orbit, PcCase, Power, RectangleHorizontal, RotateCcw, Trash2, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { clearBookmark, goToBookmark, goToPreset, resetCamera, saveCameraBookmark, toggleAutoOrbit, togglePower } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import type { CameraPreset } from "@/types/setup";

const PRESETS: { id: CameraPreset; label: string; icon: LucideIcon }[] = [
  { id: "full", label: "Full room", icon: Expand },
  { id: "desk", label: "Desk", icon: RectangleHorizontal },
  { id: "pc", label: "PC", icon: PcCase },
  { id: "workspace", label: "Workspace", icon: Laptop },
];

export function SystemStatus() {
  const power = useSetup((state) => state.config.power);
  return (
    <span role="status" className="flex items-center gap-2 whitespace-nowrap font-mono text-[11px] text-muted">
      <span className={`size-1.5 rounded-full transition-colors duration-700 ${power ? "bg-lime" : "bg-white/30"}`} />
      {power ? "SYSTEM ONLINE" : "SYSTEM OFFLINE"}
    </span>
  );
}

export function PowerButton() {
  const power = useSetup((state) => state.config.power);
  return (
    <button
      type="button"
      onClick={togglePower}
      aria-pressed={power}
      aria-label={power ? "Power off the system" : "Power on the system"}
      className={`flex h-10 flex-none items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors duration-300 active:scale-[0.97] md:h-12 md:gap-2.5 md:px-5 md:text-[14px] ${power ? "bg-white/10 text-ink hover:bg-white/16" : "bg-violet text-[#0a0b10] hover:bg-[#b39aff]"}`}
    >
      <Power className="size-[15px] md:size-[17px]" strokeWidth={2.4} />
      {power ? "Power off" : <>Power<span className="hidden sm:inline">&nbsp;system</span></>}
    </button>
  );
}

export function CameraControls() {
  const preset = useUi((state) => state.preset);
  const autoOrbit = useUi((state) => state.autoOrbit);
  const bookmarks = useUi((state) => state.bookmarks);
  const [anglesOpen, setAnglesOpen] = useState(false);

  return (
    <div className="relative flex flex-col items-center gap-2">
      {anglesOpen && (
        <div className="glass enter-fade flex items-center gap-1.5 rounded-full px-2.5 py-1.5">
          <span className="px-1.5 text-[11px] font-medium text-muted">Angles</span>
          {bookmarks.map((mark, i) => (
            <div key={i} className="flex items-center gap-0.5 rounded-full bg-white/6 p-0.5">
              <button
                type="button"
                onClick={() => (mark ? goToBookmark(i) : saveCameraBookmark(i))}
                title={mark ? `Go to angle ${i + 1}` : `Save current angle to slot ${i + 1}`}
                className={`h-7 rounded-full px-2.5 text-[12px] font-medium transition-colors ${mark ? "text-ink hover:bg-white/10" : "text-muted hover:text-ink"}`}
              >
                {mark ? `Angle ${i + 1}` : `+ Slot ${i + 1}`}
              </button>
              {mark && (
                <>
                  <button
                    type="button"
                    aria-label={`Overwrite angle ${i + 1}`}
                    title={`Overwrite angle ${i + 1}`}
                    onClick={() => saveCameraBookmark(i)}
                    className="grid size-6 place-items-center rounded-full text-[11px] text-muted hover:bg-white/10 hover:text-ink"
                  >
                    ●
                  </button>
                  <button
                    type="button"
                    aria-label={`Clear angle ${i + 1}`}
                    title={`Clear angle ${i + 1}`}
                    onClick={() => clearBookmark(i)}
                    className="grid size-6 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-ink"
                  >
                    <Trash2 size={11} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="glass flex items-center gap-1 rounded-full p-1.5">
        <div role="group" aria-label="Camera views" className="flex">
          {PRESETS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={`${label} view`}
              aria-pressed={preset === id}
              onClick={() => goToPreset(id)}
              className={`flex h-12 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors ${preset === id ? "bg-white/12 text-ink" : "text-muted hover:text-ink"}`}
            >
              <Icon size={17} strokeWidth={1.7} />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
          <button
            type="button"
            aria-label="Toggle auto-orbit"
            title="Turntable auto-orbit (O)"
            aria-pressed={autoOrbit}
            onClick={toggleAutoOrbit}
            className={`grid size-12 place-items-center rounded-full transition-colors ${autoOrbit ? "bg-white/14 text-violet" : "text-muted hover:text-ink"}`}
          >
            <Orbit size={17} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            aria-label="Saved camera angles"
            title="Saved camera angles"
            aria-expanded={anglesOpen}
            onClick={() => setAnglesOpen(!anglesOpen)}
            className={`hidden size-12 place-items-center rounded-full transition-colors sm:grid ${anglesOpen ? "bg-white/14 text-ink" : "text-muted hover:text-ink"}`}
          >
            <Bookmark size={16} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            aria-label="Reset camera"
            title="Reset camera"
            onClick={resetCamera}
            className="grid size-12 place-items-center rounded-full text-muted transition-colors hover:text-ink"
          >
            <RotateCcw size={16} strokeWidth={1.8} />
          </button>
        </div>
        <PowerButton />
      </div>
    </div>
  );
}
