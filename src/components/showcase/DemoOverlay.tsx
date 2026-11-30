"use client";

import { Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useUi } from "@/store/uiStore";
import { demoProgress, exitDemo, pauseDemo, resumeDemo, startDemo } from "@/three/animations/demoSequence";
import { IconButton } from "../ui/controls";

/** Transport controls. They fade while playing so recordings stay clean. */
export function DemoOverlay() {
  const status = useUi((state) => state.demo);
  const step = useUi((state) => state.demoStep);
  const [awake, setAwake] = useState(true);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer = window.setTimeout(() => setAwake(false), 2200);
    const wake = () => {
      setAwake(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAwake(false), 2200);
    };
    const events = ["pointermove", "pointerdown", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, wake));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, wake));
    };
  }, []);

  // The bar is driven directly; a re-render per frame would be wasted work.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${demoProgress()})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // A hidden tab stops rendering, so hold the film there too.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) pauseDemo();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const visible = awake || status !== "playing";
  return (
    <>
      {status === "finished" && (
        <div className="enter-rise pointer-events-none absolute inset-x-0 top-[15svh] z-30 text-center">
          <p className="text-[clamp(2.6rem,6vw,5.5rem)] leading-none font-semibold tracking-[-0.05em]">NEXUS</p>
          <p className="pt-3 text-[15px] text-ink/75">Design your world. Build your setup.</p>
        </div>
      )}
      <div
        className={`absolute bottom-6 left-1/2 z-40 w-[min(420px,calc(100vw-24px))] -translate-x-1/2 transition-opacity duration-500 focus-within:opacity-100 ${visible ? "opacity-100" : "opacity-0"}`}
      >
        <div className="glass overflow-hidden rounded-[18px]">
          <div className="flex items-center gap-1 p-1.5">
            {status === "finished" ? (
              <button type="button" className="btn-primary !min-h-11 flex-1 !text-[14px]" onClick={startDemo}>
                <RotateCcw size={16} /> Replay
              </button>
            ) : (
              <>
                <IconButton label={status === "paused" ? "Resume demo" : "Pause demo"} onClick={status === "paused" ? resumeDemo : pauseDemo} className="!size-11">
                  {status === "paused" ? <Play size={18} fill="currentColor" strokeWidth={0} /> : <Pause size={18} fill="currentColor" strokeWidth={0} />}
                </IconButton>
                <IconButton label="Replay demo" onClick={startDemo} className="!size-11"><RotateCcw size={17} /></IconButton>
                <span aria-live="polite" className="min-w-0 flex-1 truncate text-center text-[13px] text-ink/85">{step}</span>
              </>
            )}
            <IconButton label="Exit demo" onClick={exitDemo} className="!size-11"><X size={18} /></IconButton>
          </div>
          <div className="h-[2px] bg-white/10"><div ref={bar} className="h-full origin-left bg-violet" style={{ transform: "scaleX(0)" }} /></div>
        </div>
      </div>
    </>
  );
}
