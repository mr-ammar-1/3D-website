import { create } from "zustand";
import { createDefaultSetup, lightingFor } from "@/data/defaults";
import {
  ACCESSORY_IDS,
  BUILD_TIER_IDS,
  CASE_IDS,
  CHAIR_IDS,
  DESK_IDS,
  DESK_POSE_IDS,
  KEYBOARD_IDS,
  MONITOR_IDS,
  RGB_MODE_IDS,
  SCREEN_IDS,
  THEME_IDS,
  WEATHER_IDS,
  type AccessoryId,
  type CaseId,
  type LightLevel,
  type LightZone,
  type RgbMode,
  type SetupConfig,
  type ThemeId,
} from "@/types/setup";

const MAX_HISTORY = 24;
let lastContinuousPush = 0;

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pushHistory(past: SetupConfig[], current: SetupConfig): SetupConfig[] {
  return [...past.slice(-(MAX_HISTORY - 1)), structuredClone(current)];
}

interface SetupStore {
  config: SetupConfig;
  past: SetupConfig[];
  future: SetupConfig[];
  /** Case the visitor had before Arctic swapped it for the white one. */
  caseBeforeArctic: CaseId | null;
  set: <K extends keyof SetupConfig>(key: K, value: SetupConfig[K]) => void;
  setTheme: (theme: ThemeId) => void;
  toggleAccessory: (id: AccessoryId) => void;
  setLevel: (key: LightLevel, value: number) => void;
  setSync: (sync: boolean) => void;
  setRgbMode: (mode: RgbMode) => void;
  /** Applies to every zone when synced, or to just `zone` otherwise. */
  setColor: (color: string, zone: LightZone) => void;
  setPower: (power: boolean) => void;
  randomize: () => void;
  undo: () => boolean;
  redo: () => boolean;
  replace: (config: SetupConfig) => void;
  reset: () => void;
}

export const useSetup = create<SetupStore>()((set, get) => ({
  config: createDefaultSetup(),
  past: [],
  future: [],
  caseBeforeArctic: null,

  set: (key, value) =>
    set((state) => {
      if (state.config[key] === value) return state;
      return {
        past: pushHistory(state.past, state.config),
        future: [],
        config: { ...state.config, [key]: value },
        // A deliberate case choice is never undone by a later theme change.
        caseBeforeArctic: key === "pcCase" ? null : state.caseBeforeArctic,
      };
    }),

  setTheme: (theme) =>
    set((state) => {
      const { config } = state;
      if (config.theme === theme) return state;
      let { pcCase } = config;
      let { caseBeforeArctic } = state;
      if (theme === "arctic" && pcCase === "black") {
        caseBeforeArctic = pcCase;
        pcCase = "white";
      } else if (config.theme === "arctic" && caseBeforeArctic) {
        if (pcCase === "white") pcCase = caseBeforeArctic;
        caseBeforeArctic = null;
      }
      const defaults = lightingFor(theme);
      return {
        past: pushHistory(state.past, config),
        future: [],
        caseBeforeArctic,
        config: {
          ...config,
          theme,
          pcCase,
          // Colours follow the theme; intensities, sync and mode stay as chosen.
          lighting: { ...config.lighting, color: defaults.color, zones: defaults.zones },
        },
      };
    }),

  toggleAccessory: (id) =>
    set((state) => ({
      past: pushHistory(state.past, state.config),
      future: [],
      config: {
        ...state.config,
        accessories: { ...state.config.accessories, [id]: !state.config.accessories[id] },
      },
    })),

  setLevel: (key, value) =>
    set((state) => {
      const now = Date.now();
      const shouldPush = now - lastContinuousPush > 650;
      lastContinuousPush = now;
      return {
        past: shouldPush ? pushHistory(state.past, state.config) : state.past,
        future: [],
        config: {
          ...state.config,
          lighting: { ...state.config.lighting, levels: { ...state.config.lighting.levels, [key]: value } },
        },
      };
    }),

  setSync: (sync) =>
    set((state) => ({
      past: pushHistory(state.past, state.config),
      future: [],
      config: { ...state.config, lighting: { ...state.config.lighting, sync } },
    })),

  setRgbMode: (mode) =>
    set((state) => ({
      past: pushHistory(state.past, state.config),
      future: [],
      config: { ...state.config, lighting: { ...state.config.lighting, mode } },
    })),

  setColor: (color, zone) =>
    set((state) => {
      const now = Date.now();
      const shouldPush = now - lastContinuousPush > 650;
      lastContinuousPush = now;
      const { lighting } = state.config;
      return {
        past: shouldPush ? pushHistory(state.past, state.config) : state.past,
        future: [],
        config: {
          ...state.config,
          lighting: lighting.sync
            ? { ...lighting, color }
            : { ...lighting, zones: { ...lighting.zones, [zone]: color } },
        },
      };
    }),

  setPower: (power) => set(({ config }) => ({ config: { ...config, power } })),

  randomize: () =>
    set((state) => {
      const theme = pick(THEME_IDS);
      const baseLighting = lightingFor(theme);
      const accessories = Object.fromEntries(
        ACCESSORY_IDS.map((id) => [id, Math.random() > 0.35]),
      ) as Record<AccessoryId, boolean>;
      // Keep at least two accessories so the desk always feels lived-in.
      accessories.lamp = true;
      accessories.plant = Math.random() > 0.25;
      const next: SetupConfig = {
        theme,
        desk: pick(DESK_IDS),
        deskPose: Math.random() > 0.72 ? "stand" : pick(DESK_POSE_IDS),
        pcCase: theme === "arctic" && Math.random() > 0.3 ? "white" : pick(CASE_IDS),
        buildTier: pick(BUILD_TIER_IDS),
        monitor: pick(MONITOR_IDS),
        keyboard: pick(KEYBOARD_IDS),
        chair: pick(CHAIR_IDS),
        screen: pick(SCREEN_IDS),
        weather: pick(WEATHER_IDS),
        accessories,
        lighting: {
          ...baseLighting,
          sync: Math.random() > 0.5,
          mode: pick(RGB_MODE_IDS),
        },
        power: state.config.power || true,
      };
      return {
        past: pushHistory(state.past, state.config),
        future: [],
        caseBeforeArctic: null,
        config: next,
      };
    }),

  undo: () => {
    const { past, future, config } = get();
    if (!past.length) return false;
    const prev = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [structuredClone(config), ...future.slice(0, MAX_HISTORY - 1)],
      config: prev,
      caseBeforeArctic: null,
    });
    return true;
  },

  redo: () => {
    const { past, future, config } = get();
    if (!future.length) return false;
    const next = future[0];
    set({
      past: pushHistory(past, config),
      future: future.slice(1),
      config: next,
      caseBeforeArctic: null,
    });
    return true;
  },

  replace: (config) =>
    set((state) => ({
      past: pushHistory(state.past, state.config),
      future: [],
      config,
      caseBeforeArctic: null,
    })),

  reset: () =>
    set((state) => ({
      past: pushHistory(state.past, state.config),
      future: [],
      config: createDefaultSetup(),
      caseBeforeArctic: null,
    })),
}));
