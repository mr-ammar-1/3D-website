"use client";

import { Camera, Clapperboard, Menu, Redo2, Save, Share2, Shuffle, Undo2, Volume2, VolumeX, X } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/data/brand";
import { enterMode, randomizeSetup, redoSetup, save, share, toggleAudio, undoSetup } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import { scene } from "@/store/sceneApi";
import type { AppMode } from "@/types/setup";
import { ThemeSelector } from "../studio/ThemeSelector";
import { IconButton, Mark, Segmented } from "../ui/controls";

const MODES: { id: AppMode; label: string }[] = [
  { id: "discover", label: "Explore" },
  { id: "studio", label: "Studio" },
  { id: "showcase", label: "Showcase" },
];

function Logo() {
  return (
    <button type="button" onClick={() => enterMode("discover")} aria-label={`${BRAND} home`} className="flex min-h-11 items-center gap-2.5 rounded-lg">
      <Mark className="size-[22px] text-violet" />
      <span className="text-[15px] font-semibold tracking-[0.14em]">{BRAND}</span>
    </button>
  );
}

const navItem = "min-h-10 rounded-lg px-3 text-[14px] text-ink/80 transition-colors hover:text-ink aria-[current=page]:text-ink";

function DiscoverBar() {
  const patch = useUi((state) => state.patch);
  return (
    <header className="absolute inset-x-0 top-0 z-30 flex h-[72px] items-center justify-between gap-4 px-5 md:px-10">
      <Logo />
      <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
        <button type="button" className={navItem} aria-current="page" onClick={() => enterMode("discover")}>Explore</button>
        <button type="button" className={navItem} onClick={() => enterMode("studio")}>Studio</button>
        <button type="button" className={navItem} onClick={() => patch({ overlay: "gallery" })}>Gallery</button>
        <button type="button" className={navItem} onClick={() => patch({ overlay: "about" })}>About</button>
      </nav>
      <div className="flex items-center gap-2">
        <button type="button" className="btn-ghost !min-h-11 !px-5 !text-[14px]" onClick={() => enterMode("studio")}>Enter studio</button>
        <div className="md:hidden"><MobileMenu /></div>
      </div>
    </header>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const mode = useUi((state) => state.mode);
  const patch = useUi((state) => state.patch);
  const go = (run: () => void) => () => {
    setOpen(false);
    run();
  };
  const items: { label: string; run: () => void; current?: boolean }[] = [
    { label: "Explore", run: () => enterMode("discover"), current: mode === "discover" },
    { label: "Studio", run: () => enterMode("studio"), current: mode === "studio" },
    { label: "Showcase", run: () => enterMode("showcase"), current: mode === "showcase" },
    { label: "Gallery", run: () => patch({ overlay: "gallery" }) },
    { label: "About", run: () => patch({ overlay: "about" }) },
    { label: "Play demo", run: scene.startDemo },
  ];
  return (
    <div className="relative">
      <IconButton label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="!size-11">
        {open ? <X size={20} /> : <Menu size={20} />}
      </IconButton>
      {open && (
        <nav aria-label="Menu" className="glass enter-fade absolute top-12 right-0 z-50 grid w-48 rounded-[16px] p-1.5 !bg-[#101118]/95">
          {items.map(({ label, run, current }) => (
            <button key={label} type="button" onClick={go(run)} aria-current={current ? "page" : undefined} className="min-h-11 rounded-[11px] px-3 text-left text-[15px] text-ink/85 hover:bg-white/8 aria-[current=page]:text-violet">
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

function AppBar() {
  const mode = useUi((state) => state.mode);
  const audioEnabled = useUi((state) => state.audioEnabled);
  const canUndo = useSetup((state) => state.past.length > 0);
  const canRedo = useSetup((state) => state.future.length > 0);
  const patch = useUi((state) => state.patch);
  return (
    <header className="absolute inset-x-0 top-0 z-30 flex h-[68px] items-center justify-between gap-3 px-3 lg:px-4">
      <div className="flex items-center gap-4 pl-1">
        <Logo />
        <div className="glass hidden w-[276px] rounded-[15px] p-0.5 lg:block">
          <Segmented label="Mode" value={mode} options={MODES} onChange={enterMode} />
        </div>
      </div>
      <div className="glass hidden rounded-[15px] p-[3px] md:block">
        <ThemeSelector />
      </div>
      <div className="flex items-center gap-1.5">
        <button type="button" className={`${navItem} hidden xl:block`} onClick={() => patch({ overlay: "gallery" })}>Gallery</button>
        <button type="button" className={`${navItem} hidden xl:block`} onClick={() => patch({ overlay: "about" })}>About</button>
        <div className="glass hidden rounded-[14px] p-[3px] sm:flex">
          <IconButton label="Undo (Ctrl+Z)" onClick={undoSetup} disabled={!canUndo}><Undo2 size={16} strokeWidth={1.7} /></IconButton>
          <IconButton label="Redo (Ctrl+Shift+Z)" onClick={redoSetup} disabled={!canRedo}><Redo2 size={16} strokeWidth={1.7} /></IconButton>
          <IconButton label="Randomize setup (R)" onClick={randomizeSetup}><Shuffle size={16} strokeWidth={1.7} /></IconButton>
        </div>
        <div className="glass flex rounded-[14px] p-[3px]">
          <IconButton label={audioEnabled ? "Mute audio (M)" : "Enable soundscape (M)"} active={audioEnabled} onClick={toggleAudio}>
            {audioEnabled ? <Volume2 size={17} strokeWidth={1.7} /> : <VolumeX size={17} strokeWidth={1.7} />}
          </IconButton>
          <IconButton label="Play demo" onClick={scene.startDemo}><Clapperboard size={17} strokeWidth={1.7} /></IconButton>
          <IconButton label="Save setup" onClick={save} className="max-[400px]:!hidden"><Save size={17} strokeWidth={1.7} /></IconButton>
          <IconButton label="Take screenshot" onClick={() => void scene.screenshot()}><Camera size={17} strokeWidth={1.7} /></IconButton>
          <IconButton label="Share setup" onClick={() => void share()}><Share2 size={17} strokeWidth={1.7} /></IconButton>
        </div>
        <div className="xl:hidden"><MobileMenu /></div>
      </div>
    </header>
  );
}

export function TopBar() {
  const mode = useUi((state) => state.mode);
  return mode === "discover" ? <DiscoverBar /> : <AppBar />;
}
