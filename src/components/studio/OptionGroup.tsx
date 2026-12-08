"use client";

import { Keyboard } from "lucide-react";
import { useEffect, useRef } from "react";
import { soundscape } from "@/audio/soundscape";
import {
  ACCESSORY_OPTIONS,
  BUILD_TIER_OPTIONS,
  CASE_OPTIONS,
  CHAIR_OPTIONS,
  DESK_OPTIONS,
  DESK_POSE_OPTIONS,
  KEYBOARD_OPTIONS,
  MONITOR_OPTIONS,
  SCREEN_OPTIONS,
  type Option,
} from "@/data/options";
import { THEMES } from "@/data/themes";
import { useSetup } from "@/store/setupStore";
import { scene } from "@/store/sceneApi";
import { useUi } from "@/store/uiStore";
import type { Category, SetupConfig } from "@/types/setup";
import { Heading, OptionRow, Segmented, SwitchRow } from "../ui/controls";

type ChoiceKey = Exclude<Category, "accessories">;

const CHOICES: { [K in ChoiceKey]: Option<SetupConfig[K]>[] } = {
  desk: DESK_OPTIONS,
  pcCase: CASE_OPTIONS,
  monitor: MONITOR_OPTIONS,
  keyboard: KEYBOARD_OPTIONS,
  chair: CHAIR_OPTIONS,
};

const NAMES: Record<ChoiceKey, string> = {
  desk: "Desk",
  pcCase: "PC case",
  monitor: "Monitor",
  keyboard: "Keyboard",
  chair: "Chair",
};

function Choices({ category }: { category: ChoiceKey }) {
  const value = useSetup((state) => state.config[category]);
  const set = useSetup((state) => state.set);
  return (
    <div role="radiogroup" aria-label={NAMES[category]} className="grid gap-1">
      {CHOICES[category].map((option) => (
        <OptionRow
          key={option.id}
          name={NAMES[category]}
          label={option.label}
          note={option.note}
          swatch={option.swatch}
          on={value === option.id}
          onSelect={() => set(category, option.id as never)}
        />
      ))}
    </div>
  );
}

function ScreenThumb({ id }: { id: (typeof SCREEN_OPTIONS)[number]["id"] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useUi((state) => state.sceneReady);
  const theme = useSetup((state) => state.config.theme);
  useEffect(() => {
    if (ready && ref.current) scene.paintScreen(ref.current, id, THEMES[theme]);
  }, [id, theme, ready]);
  return <canvas ref={ref} width={256} height={144} aria-hidden="true" className="aspect-video w-full rounded-[8px]" />;
}

export function ScreenPicker() {
  const screen = useSetup((state) => state.config.screen);
  const set = useSetup((state) => state.set);
  return (
    <div>
      <Heading>On screen</Heading>
      <div role="radiogroup" aria-label="Screen content" className="grid grid-cols-3 gap-2">
        {SCREEN_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={screen === option.id}
            aria-label={`${option.label}: ${option.note}`}
            title={option.note}
            onClick={() => set("screen", option.id)}
            className={`rounded-[12px] border p-1 text-left transition-colors ${screen === option.id ? "border-violet bg-white/8" : "border-transparent hover:bg-white/6"}`}
          >
            <ScreenThumb id={option.id} />
            <span className="block px-1 pt-1 pb-0.5 text-[12px] text-ink/90">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AccessoryToggles() {
  const accessories = useSetup((state) => state.config.accessories);
  const toggle = useSetup((state) => state.toggleAccessory);
  return (
    <div className="grid gap-0.5">
      {ACCESSORY_OPTIONS.map((option) => (
        <SwitchRow key={option.id} label={option.label} note={option.note} on={accessories[option.id]} onToggle={() => toggle(option.id)} />
      ))}
    </div>
  );
}

function DeskPoseControl() {
  const pose = useSetup((state) => state.config.deskPose);
  const set = useSetup((state) => state.set);
  return (
    <div>
      <Heading>Desk height</Heading>
      <Segmented
        label="Desk height"
        value={pose}
        options={DESK_POSE_OPTIONS.map(({ id, label }) => ({ id, label }))}
        onChange={(value) => set("deskPose", value)}
      />
    </div>
  );
}

function BuildTierControl() {
  const buildTier = useSetup((state) => state.config.buildTier);
  const set = useSetup((state) => state.set);
  const current = BUILD_TIER_OPTIONS.find((item) => item.id === buildTier);
  return (
    <div>
      <Heading aside={<span className="text-[11px] text-muted">{current?.note}</span>}>Hardware tier</Heading>
      <Segmented
        label="Hardware tier"
        value={buildTier}
        options={BUILD_TIER_OPTIONS.map(({ id, label }) => ({ id, label }))}
        onChange={(value) => set("buildTier", value)}
      />
    </div>
  );
}

function KeyboardTestButton() {
  const run = () => {
    scene.triggerKeyRipple(1.1);
    soundscape.playKeyClick(1);
  };
  return (
    <button type="button" onClick={run} className="btn-ghost w-full">
      <Keyboard size={16} />
      Test key ripple
    </button>
  );
}

export function OptionGroup({ category }: { category: Category }) {
  if (category === "accessories") return <AccessoryToggles />;
  return (
    <div className="grid gap-5">
      <Choices category={category} />
      {category === "desk" && <DeskPoseControl />}
      {category === "pcCase" && <BuildTierControl />}
      {category === "monitor" && <ScreenPicker />}
      {category === "keyboard" && <KeyboardTestButton />}
    </div>
  );
}
