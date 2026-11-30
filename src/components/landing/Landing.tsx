"use client";

import { ArrowRight, Play } from "lucide-react";
import { enterMode } from "@/store/actions";
import { startDemo } from "@/three/animations/demoSequence";

export function Landing() {
  return (
    <>
      <div className="landing-scrim pointer-events-none absolute inset-0 z-10 max-md:hidden" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[62%] bg-gradient-to-t from-bg via-bg/75 to-transparent md:hidden" />
      <section className="absolute inset-x-0 bottom-0 z-20 px-5 pb-8 md:inset-y-0 md:right-auto md:flex md:w-[54%] md:max-w-[720px] md:flex-col md:justify-center md:px-10 md:pb-0 lg:pl-[5.5vw]">
        <h1 className="text-[clamp(2.6rem,5.5vw,5.6rem)] leading-[0.98] font-semibold tracking-[-0.05em] whitespace-nowrap">
          <span className="enter-rise block" style={{ animationDelay: "0.35s" }}>Your space.</span>
          <span className="enter-rise block text-white/60" style={{ animationDelay: "0.5s" }}>Your imagination.</span>
        </h1>
        <p className="enter-rise max-w-[44ch] pt-5 text-[15px] leading-relaxed text-ink/75 md:pt-7 md:text-[17px]" style={{ animationDelay: "0.7s" }}>
          Build your dream gaming setup in a fully interactive 3D environment. Customize every detail, experiment with lighting and create something uniquely yours.
        </p>
        <div className="enter-rise flex flex-wrap gap-3 pt-7 md:pt-9" style={{ animationDelay: "0.9s" }}>
          <button type="button" className="btn-primary" onClick={() => enterMode("studio")}>
            Start building
            <ArrowRight size={17} />
          </button>
          <button type="button" className="btn-ghost" onClick={startDemo}>
            <Play size={15} fill="currentColor" strokeWidth={0} />
            Explore experience
          </button>
        </div>
      </section>
      <p className="enter-fade absolute bottom-8 z-20 hidden px-10 text-[13px] text-muted md:block lg:pl-[5.5vw]" style={{ animationDelay: "1.4s" }}>
        Design your world. Build your setup.
      </p>
    </>
  );
}
