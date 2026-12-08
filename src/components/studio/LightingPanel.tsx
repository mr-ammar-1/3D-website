"use client";

import { useState } from "react";
import { COLOR_PRESETS, LEVEL_LABELS, RGB_MODE_OPTIONS, WEATHER_OPTIONS, ZONE_LABELS } from "@/data/options";
import { setAudioVolume, toggleAudio } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import { LIGHT_LEVELS, LIGHT_ZONES, type LightZone } from "@/types/setup";
import { Heading, Segmented, Slider, SwitchRow } from "../ui/controls";

export function LightingPanel() {
  const lighting = useSetup((state) => state.config.lighting);
  const weather = useSetup((state) => state.config.weather);
  const set = useSetup((state) => state.set);
  const setLevel = useSetup((state) => state.setLevel);
  const setSync = useSetup((state) => state.setSync);
  const setRgbMode = useSetup((state) => state.setRgbMode);
  const setColor = useSetup((state) => state.setColor);
  const audioEnabled = useUi((state) => state.audioEnabled);
  const audioVolume = useUi((state) => state.audioVolume);
  const [zone, setZone] = useState<LightZone>("desk");
  const color = lighting.sync ? lighting.color : lighting.zones[zone];

  return (
    <div className="grid gap-5">
      <section>
        <Heading>Levels</Heading>
        <div className="grid gap-0.5">
          {LIGHT_LEVELS.map((key) => (
            <Slider key={key} label={LEVEL_LABELS[key]} value={lighting.levels[key]} onChange={(value) => setLevel(key, value)} />
          ))}
        </div>
      </section>

      <section className="grid gap-2.5">
        <Heading>RGB effect</Heading>
        <Segmented label="RGB effect" value={lighting.mode} options={RGB_MODE_OPTIONS} onChange={setRgbMode} />
      </section>

      <section className="grid gap-2.5">
        <Heading>Outside weather</Heading>
        <Segmented label="Window weather" value={weather} options={WEATHER_OPTIONS} onChange={(value) => set("weather", value)} />
      </section>

      <section className="grid gap-2">
        <Heading>Room soundscape</Heading>
        <SwitchRow
          label="Ambient audio"
          note={audioEnabled ? "PC fans, keys and weather" : "Muted"}
          on={audioEnabled}
          onToggle={toggleAudio}
        />
        {audioEnabled && <Slider label="Volume" value={audioVolume} onChange={setAudioVolume} />}
      </section>

      <section className="grid gap-3">
        <Heading>RGB colour</Heading>
        <SwitchRow
          label="Sync lighting"
          note={lighting.sync ? "One colour everywhere" : "Each zone has its own colour"}
          on={lighting.sync}
          onToggle={() => setSync(!lighting.sync)}
        />
        {!lighting.sync && (
          <Segmented
            label="Lighting zone"
            value={zone}
            onChange={setZone}
            options={LIGHT_ZONES.map((id) => ({ id, label: ZONE_LABELS[id] }))}
          />
        )}
        <div className="flex items-center justify-between px-0.5" role="group" aria-label="Colour presets">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-label={preset.label}
              title={preset.label}
              aria-pressed={color === preset.hex}
              onClick={() => setColor(preset.hex, zone)}
              className="grid size-9 place-items-center rounded-full"
            >
              <span
                className={`size-6 rounded-full transition-transform ${color === preset.hex ? "scale-110 ring-2 ring-white ring-offset-[3px] ring-offset-[#12131a]" : "hover:scale-110"}`}
                style={{ background: preset.hex }}
              />
            </button>
          ))}
        </div>
        <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-white/5 px-3">
          <span className="text-[13px]">Custom</span>
          <span className="flex items-center gap-3">
            <span className="font-mono text-[12px] uppercase text-muted">{color}</span>
            <input
              type="color"
              value={color}
              aria-label="Custom RGB colour"
              onChange={(event) => setColor(event.target.value, zone)}
              className="size-8 cursor-pointer rounded-lg border border-white/15 bg-transparent p-0.5"
            />
          </span>
        </label>
      </section>
    </div>
  );
}
