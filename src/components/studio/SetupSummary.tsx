"use client";

import { Download, FolderOpen, RotateCcw, Share2, Save } from "lucide-react";
import {
  ACCESSORY_OPTIONS,
  CASE_OPTIONS,
  CHAIR_OPTIONS,
  DESK_OPTIONS,
  KEYBOARD_OPTIONS,
  labelOf,
  MONITOR_OPTIONS,
  SCREEN_OPTIONS,
} from "@/data/options";
import { THEMES } from "@/data/themes";
import { load, reset, save, share } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { takeScreenshot } from "@/three/interactions/screenshot";

export function useSummaryRows(): [string, string][] {
  const config = useSetup((state) => state.config);
  const extras = ACCESSORY_OPTIONS.filter(({ id }) => config.accessories[id]).map(({ label }) => label);
  return [
    ["Theme", THEMES[config.theme].label],
    ["Desk", labelOf(DESK_OPTIONS, config.desk)],
    ["PC case", labelOf(CASE_OPTIONS, config.pcCase)],
    ["Monitor", labelOf(MONITOR_OPTIONS, config.monitor)],
    ["Screen", labelOf(SCREEN_OPTIONS, config.screen)],
    ["Keyboard", labelOf(KEYBOARD_OPTIONS, config.keyboard)],
    ["Chair", labelOf(CHAIR_OPTIONS, config.chair)],
    ["Extras", extras.length ? extras.join(", ") : "None"],
  ];
}

export function LightSwatches() {
  const lighting = useSetup((state) => state.config.lighting);
  const colors = lighting.sync ? [lighting.color] : Object.values(lighting.zones);
  return (
    <span className="flex items-center justify-end gap-1.5">
      {colors.map((color, i) => (
        <span key={i} className="size-3.5 rounded-full border border-white/25" style={{ background: color }} title={color} />
      ))}
      <span className="pl-1">{lighting.sync ? "Synced" : "By zone"}</span>
    </span>
  );
}

const ACTIONS = [
  { label: "Save", icon: Save, run: save },
  { label: "Load", icon: FolderOpen, run: load },
  { label: "Share", icon: Share2, run: () => void share() },
  { label: "Screenshot", icon: Download, run: () => void takeScreenshot() },
  { label: "Reset", icon: RotateCcw, run: reset },
];

export function SetupSummary() {
  const rows = useSummaryRows();
  return (
    <div className="grid gap-4">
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
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/6 text-[13px] font-medium transition-colors hover:bg-white/12 ${i === ACTIONS.length - 1 ? "col-span-2 text-muted" : ""}`}
          >
            <Icon size={15} strokeWidth={1.8} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
