import * as THREE from "three";
import { THEMES, type ThemeDef } from "@/data/themes";
import { LIGHT_LEVELS, LIGHT_ZONES, type LightLevel, type LightZone, type RgbMode, type ThemeId } from "@/types/setup";

/**
 * Mutable scene state. GSAP writes to `rig`, the director eases `live` toward
 * the store every frame, and materials read from both. Nothing here goes
 * through React, so animation never causes a re-render.
 */
export const rig = {
  /** Power-up channels, 0 = off and 1 = fully on. */
  power: { led: 0, fans: 0, pc: 0, monitor: 0, keyboard: 0, desk: 0, ambient: 0 },
  /** Landing preview: shows the room lit even while the system is off. */
  attract: 1,
  /** Momentary overdrive used by the power-up flash. */
  surge: 0,
  /** 0 = PC on its pedestal, 1 = presented to the camera. */
  present: 0,
  /** 0 = glass panel fitted, 1 = removed. */
  panel: 0,
  /** 0 = assembled, 1 = exploded. */
  explode: 0,
  /** Room dimming while inspecting the PC. */
  dim: 0,
  /** Standing desk height offset in metres (0 = sitting, 0.32 = standing). */
  deskLift: 0,
  /** Real-time audio / reactive pulse energy (0-1). */
  rgbEnergy: 0,
  fovKick: 0,
  intro: 0,
};

export type PowerChannel = keyof typeof rig.power;

/** Effective power, including the landing preview. */
export const powerOf = (channel: PowerChannel): number => Math.max(rig.power[channel], rig.attract);

type ColorKey = keyof ThemeDef["colors"];
type LevelKey = keyof ThemeDef["levels"];

interface ParsedTheme {
  colors: Record<ColorKey, THREE.Color>;
  levels: Record<LevelKey, number>;
}

function parse(theme: ThemeDef): ParsedTheme {
  return {
    colors: Object.fromEntries(
      Object.entries(theme.colors).map(([key, value]) => [key, new THREE.Color(value)]),
    ) as Record<ColorKey, THREE.Color>,
    levels: { ...theme.levels },
  };
}

const parsed = Object.fromEntries(
  Object.values(THEMES).map((theme) => [theme.id, parse(theme)]),
) as Record<ThemeId, ParsedTheme>;

const initial = parse(THEMES.cyberpunk);

export const live = {
  colors: initial.colors,
  levels: initial.levels,
  sliders: Object.fromEntries(LIGHT_LEVELS.map((key) => [key, 1])) as Record<LightLevel, number>,
  zones: Object.fromEntries(
    LIGHT_ZONES.map((zone) => [zone, new THREE.Color(THEMES.cyberpunk.rgb.zones[zone])]),
  ) as Record<LightZone, THREE.Color>,
  /** Average colour of the current screen content. */
  screen: new THREE.Color("#6d5bd0"),
};

const colorKeys = Object.keys(initial.colors) as ColorKey[];
const levelKeys = Object.keys(initial.levels) as LevelKey[];
const target = new THREE.Color();
const hsl = { h: 0, s: 0, l: 0 };

/** Eases every live value toward the given configuration. */
export function stepLive(
  dt: number,
  theme: ThemeId,
  sliders: Record<LightLevel, number>,
  zoneColor: (zone: LightZone) => string,
  screenColor: string,
  rgbMode: RgbMode = "steady",
  elapsed = 0,
  energy = 0,
): void {
  const k = 1 - Math.exp(-dt * 3.2);
  const quick = 1 - Math.exp(-dt * 9);
  const goal = parsed[theme];
  for (const key of colorKeys) live.colors[key].lerp(goal.colors[key], k);
  for (const key of levelKeys) live.levels[key] += (goal.levels[key] - live.levels[key]) * k;
  for (const key of LIGHT_LEVELS) live.sliders[key] += (sliders[key] / 50 - live.sliders[key]) * quick;

  rig.rgbEnergy += (energy - rig.rgbEnergy) * quick;

  LIGHT_ZONES.forEach((zone, index) => {
    target.set(zoneColor(zone));
    if (rgbMode === "wave") {
      target.getHSL(hsl);
      const shift = (elapsed * 0.14 + index * 0.18) % 1;
      target.setHSL((hsl.h + shift) % 1, Math.max(0.55, hsl.s), hsl.l);
    } else if (rgbMode === "pulse") {
      const wave = 0.55 + 0.45 * Math.sin(elapsed * 2.1);
      target.multiplyScalar(wave);
    } else if (rgbMode === "reactive") {
      target.getHSL(hsl);
      const boost = 0.55 + rig.rgbEnergy * 0.85;
      target.setHSL((hsl.h + rig.rgbEnergy * 0.12 + index * 0.05) % 1, hsl.s, Math.min(0.75, hsl.l * boost));
    }
    const zoneLerp = rgbMode === "steady" ? Math.min(1, k * 1.4) : Math.min(1, dt * 12);
    live.zones[zone].lerp(target, zoneLerp);
  });

  live.screen.lerp(target.set(screenColor), k);
}

/** Interpolates an [idle, on] pair by the ambient power channel. */
export function level(idle: LevelKey, on: LevelKey): number {
  return THREE.MathUtils.lerp(live.levels[idle], live.levels[on], powerOf("ambient"));
}

/** Objects spun by the fan loop. Value is a speed multiplier. */
export const fans = new Map<THREE.Object3D, number>();
