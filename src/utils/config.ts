import { BRAND_SLUG } from "@/data/brand";
import { createDefaultSetup } from "@/data/defaults";
import {
  ACCESSORY_IDS,
  BUILD_TIER_IDS,
  CASE_IDS,
  CHAIR_IDS,
  DESK_IDS,
  DESK_POSE_IDS,
  KEYBOARD_IDS,
  LIGHT_LEVELS,
  LIGHT_ZONES,
  MONITOR_IDS,
  RGB_MODE_IDS,
  SCREEN_IDS,
  THEME_IDS,
  WEATHER_IDS,
  type SetupConfig,
} from "@/types/setup";

const STORAGE_KEY = `${BRAND_SLUG}.setup.v1`;
/** Key used before the rename, so earlier saves still load. */
const LEGACY_KEY = "nexus.setup.v1";
const SHARE_PARAM = "setup";
/** Longest share payload that will be parsed. Real ones are ~600 characters. */
const MAX_PAYLOAD = 4000;

type Json = Record<string, unknown>;

const isRecord = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isOneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

const isHex = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

const isLevel = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;

const LEGACY_ACCESSORY_IDS = ["headphones", "microphone", "speakers", "plant", "lamp", "decor"] as const;

/**
 * Validates an untrusted value against the config schema. Returns a fresh,
 * fully-populated config, or null if anything is missing or out of range.
 */
export function parseConfig(value: unknown): SetupConfig | null {
  if (!isRecord(value)) return null;
  const {
    theme,
    desk,
    deskPose,
    pcCase,
    buildTier,
    monitor,
    keyboard,
    chair,
    screen,
    weather,
    accessories,
    lighting,
    power,
  } = value;

  if (
    !isOneOf(THEME_IDS, theme) ||
    !isOneOf(DESK_IDS, desk) ||
    (deskPose !== undefined && !isOneOf(DESK_POSE_IDS, deskPose)) ||
    !isOneOf(CASE_IDS, pcCase) ||
    (buildTier !== undefined && !isOneOf(BUILD_TIER_IDS, buildTier)) ||
    !isOneOf(MONITOR_IDS, monitor) ||
    !isOneOf(KEYBOARD_IDS, keyboard) ||
    !isOneOf(CHAIR_IDS, chair) ||
    !isOneOf(SCREEN_IDS, screen) ||
    (weather !== undefined && !isOneOf(WEATHER_IDS, weather)) ||
    typeof power !== "boolean" ||
    !isRecord(accessories) ||
    !isRecord(lighting) ||
    !isRecord(lighting.levels) ||
    !isRecord(lighting.zones) ||
    typeof lighting.sync !== "boolean" ||
    !isHex(lighting.color) ||
    (lighting.mode !== undefined && !isOneOf(RGB_MODE_IDS, lighting.mode))
  ) {
    return null;
  }

  const config = createDefaultSetup();
  Object.assign(config, {
    theme,
    desk,
    deskPose: deskPose ?? config.deskPose,
    pcCase,
    buildTier: buildTier ?? config.buildTier,
    monitor,
    keyboard,
    chair,
    screen,
    weather: weather ?? config.weather,
    power,
  });

  for (const id of ACCESSORY_IDS) {
    const on = accessories[id];
    const isLegacy = (LEGACY_ACCESSORY_IDS as readonly string[]).includes(id);
    if (on === undefined && !isLegacy) {
      config.accessories[id] = false;
      continue;
    }
    if (typeof on !== "boolean") return null;
    config.accessories[id] = on;
  }
  for (const key of LIGHT_LEVELS) {
    const level = lighting.levels[key];
    if (!isLevel(level)) return null;
    config.lighting.levels[key] = Math.round(level);
  }
  for (const zone of LIGHT_ZONES) {
    const color = lighting.zones[zone];
    if (!isHex(color)) return null;
    config.lighting.zones[zone] = color.toLowerCase();
  }
  config.lighting.sync = lighting.sync;
  config.lighting.color = lighting.color.toLowerCase();
  config.lighting.mode = lighting.mode ?? "steady";
  return config;
}

export function encodeConfig(config: SetupConfig): string {
  return btoa(JSON.stringify(config)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decodeConfig(payload: string): SetupConfig | null {
  if (!payload || payload.length > MAX_PAYLOAD || !/^[\w-]+$/.test(payload)) return null;
  try {
    return parseConfig(JSON.parse(atob(payload.replaceAll("-", "+").replaceAll("_", "/"))));
  } catch {
    return null;
  }
}

export function buildShareUrl(config: SetupConfig): string {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(SHARE_PARAM, encodeConfig(config));
  return url.toString();
}

export type SharedResult = { status: "none" } | { status: "invalid" } | { status: "ok"; config: SetupConfig };

export function readSharedConfig(search: string): SharedResult {
  const payload = new URLSearchParams(search).get(SHARE_PARAM);
  if (payload === null) return { status: "none" };
  const config = decodeConfig(payload);
  return config ? { status: "ok", config } : { status: "invalid" };
}

export function saveConfig(config: SetupConfig): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export type LoadResult = { status: "empty" } | { status: "invalid" } | { status: "ok"; config: SetupConfig };

export function loadConfig(): LoadResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (raw === null) return { status: "empty" };
    const config = parseConfig(JSON.parse(raw));
    return config ? { status: "ok", config } : { status: "invalid" };
  } catch {
    return { status: "invalid" };
  }
}
