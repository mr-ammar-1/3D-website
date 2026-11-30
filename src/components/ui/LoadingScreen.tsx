"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/data/brand";
import { useUi } from "@/store/uiStore";
import { Mark } from "./controls";

const SLOW_AFTER = 15000;
/** Progress reported once the 3D code has arrived. */
const ENGINE_LOADED = 0.42;

/** Covers the first load. Server-rendered, so it is the first thing painted. */
export function LoadingScreen() {
  const ready = useUi((state) => state.sceneReady);
  const failed = useUi((state) => state.sceneFailed !== null);
  const value = useUi((state) => state.loadProgress);
  const [slow, setSlow] = useState(false);
  const [gone, setGone] = useState(false);
  const [creep, setCreep] = useState(0.08);
  const downloading = value < ENGINE_LOADED;

  // Browsers do not report module download progress, so the bar eases toward
  // the next real milestone and never passes it.
  useEffect(() => {
    if (!downloading) return;
    const timer = window.setInterval(() => setCreep((now) => now + (ENGINE_LOADED - 0.03 - now) * 0.06), 160);
    return () => window.clearInterval(timer);
  }, [downloading]);

  useEffect(() => {
    if (ready) {
      const timer = window.setTimeout(() => setGone(true), 900);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (gone || failed) return null;
  const percent = ready ? 100 : Math.round((downloading ? Math.max(value, creep) : value) * 100);

  return (
    <div className={`absolute inset-0 z-[60] grid place-items-center bg-bg transition-opacity duration-700 ${ready ? "pointer-events-none opacity-0" : ""}`}>
      <div className="flex w-[min(260px,70vw)] flex-col items-center">
        <Mark className="loader-mark size-12 text-violet" />
        <p className="pt-5 text-[15px] font-semibold tracking-[0.22em]">{BRAND}</p>
        <div
          role="progressbar"
          aria-label="Loading the room"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-7 h-[2px] w-full overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full origin-left bg-violet transition-transform duration-500 ease-out" style={{ transform: `scaleX(${percent / 100})` }} />
        </div>
        <p className="pt-3 text-[13px] tabular-nums text-muted">{percent}%</p>
        {!ready && (
          <div role="status" className="min-h-14 pt-2 text-center text-[13px] text-muted">
            <span className="sr-only">Loading the room</span>
            {slow && (
              <span className="enter-fade">
                Still loading on a slow connection.{" "}
                <button type="button" className="min-h-9 text-ink underline underline-offset-4" onClick={() => window.location.reload()}>Reload</button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
