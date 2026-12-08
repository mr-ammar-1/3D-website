"use client";

import { Cpu, Download, FolderOpen, RotateCcw, Save, Share2, Shuffle, Zap } from "lucide-react";
import {
  ACCESSORY_OPTIONS,
  BUILD_TIER_OPTIONS,
  CASE_OPTIONS,
  CHAIR_OPTIONS,
  DESK_OPTIONS,
  DESK_POSE_OPTIONS,
  KEYBOARD_OPTIONS,
  labelOf,
  MONITOR_OPTIONS,
  RGB_MODE_OPTIONS,
  SCREEN_OPTIONS,
  WEATHER_OPTIONS,
} from "@/data/options";
import { estimateSetup } from "@/data/specs";
import { THEMES } from "@/data/themes";
import { load, randomizeSetup, reset, save, share } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { scene } from "@/store/sceneApi";

export function useSummaryRows(): [string, string][] {
  const config = useSetup((state) => state.config);
  const extras = ACCESSORY_OPTIONS.filter(({ id }) => config.accessories[id]).map(({ label }) => label);
  return [
    ["Theme", THEMES[config.theme].label],
    ["Desk", `${labelOf(DESK_OPTIONS, config.desk)} · ${labelOf(DESK_POSE_OPTIONS, config.deskPose)}`],
    ["PC case", `${labelOf(CASE_OPTIONS, config.pcCase)} · ${labelOf(BUILD_TIER_OPTIONS, config.buildTier)}`],
    ["Monitor", labelOf(MONITOR_OPTIONS, config.monitor)],
    ["Screen", labelOf(SCREEN_OPTIONS, config.screen)],
    ["Keyboard", labelOf(KEYBOARD_OPTIONS, config.keyboard)],
    ["Chair", labelOf(CHAIR_OPTIONS, config.chair)],
    ["Weather", labelOf(WEATHER_OPTIONS, config.weather)],
    ["Extras", extras.length ? extras.join(", ") : "None"],
  ];
}

export function LightSwatches() {
  const lighting = useSetup((state) => state.config.lighting);
  const colors = lighting.sync ? [lighting.color] : Object.values(lighting.zones);
  const modeLabel = labelOf(RGB_MODE_OPTIONS, lighting.mode);
  return (
    <span className="flex items-center justify-end gap-1.5">
      {colors.map((color, i) => (
        <span key={i} className="size-3.5 rounded-full border border-white/25" style={{ background: color }} title={color} />
      ))}
      <span className="pl-1">
        {lighting.sync ? "Synced" : "By zone"} · {modeLabel}
      </span>
    </span>
  );
}

const ACTIONS = [
  { label: "Save", icon: Save, run: save },
  { label: "Load", icon: FolderOpen, run: load },
  { label: "Share", icon: Share2, run: () => void share() },
  { label: "Screenshot", icon: Download, run: () => void scene.screenshot() },
  { label: "Surprise me", icon: Shuffle, run: randomizeSetup },
  { label: "Reset", icon: RotateCcw, run: reset },
];

export function SetupSummary() {
  const config = useSetup((state) => state.config);
  const rows = useSummaryRows();
  const est = estimateSetup(config);
  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-white/8 bg-white/4 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-muted">Estimated build</span>
          <span className="text-[20px] font-semibold tracking-[-0.02em] tabular-nums">
            ${est.totalPrice.toLocaleString("en-US")}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2 py-1.5">
            <Zap size={13} className="text-violet" />
            <span className="text-muted">Peak</span>
            <span className="ml-auto font-mono tabular-nums">{est.peakWatts} W</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2 py-1.5">
            <Cpu size={13} className="text-lime" />
            <span className="text-muted">1440p</span>
            <span className="ml-auto font-mono tabular-nums">{est.fps1440} fps</span>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-muted">
          {est.tier.cpu} · {est.tier.gpu} · Rec. {est.recommendedPsu} W PSU
        </p>
      </div>

      <dl className="divide-y divide-white/7">
        {rows.map(([name, value]) => (
          <div key={name} className="grid grid-cols-[82px_1fr] gap-3 px-1 py-2 text-[13px]">
            <dt className="text-muted">{name}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
        <div className="grid grid-cols-[82px_1fr] gap-3 px-1 py-2 text-[13px]">
          <dt className="text-muted">Lighting</dt>
          <dd className="text-right"><LightSwatches /></dd>
        </div>
      </dl>
      <div className="grid grid-cols-2 gap-1.5">
        {ACTIONS.map(({ label, icon: Icon, run }, i) => (
          <button
            key={label}
            type="button"
            onClick={run}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/6 text-[13px] font-medium transition-colors hover:bg-white/12 ${i === ACTIONS.length - 1 ? "text-muted" : ""}`}
          >
            <Icon size={15} strokeWidth={1.8} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
