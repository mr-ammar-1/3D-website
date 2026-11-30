import { create } from "zustand";
import { createDefaultSetup, lightingFor } from "@/data/defaults";
import type {
  AccessoryId,
  CaseId,
  LightLevel,
  LightZone,
  SetupConfig,
  ThemeId,
} from "@/types/setup";

interface SetupStore {
  config: SetupConfig;
  /** Case the visitor had before Arctic swapped it for the white one. */
  caseBeforeArctic: CaseId | null;
  set: <K extends keyof SetupConfig>(key: K, value: SetupConfig[K]) => void;
  setTheme: (theme: ThemeId) => void;
  toggleAccessory: (id: AccessoryId) => void;
  setLevel: (key: LightLevel, value: number) => void;
  setSync: (sync: boolean) => void;
  /** Applies to every zone when synced, or to just `zone` otherwise. */
  setColor: (color: string, zone: LightZone) => void;
  setPower: (power: boolean) => void;
  replace: (config: SetupConfig) => void;
  reset: () => void;
}

export const useSetup = create<SetupStore>()((set) => ({
  config: createDefaultSetup(),
  caseBeforeArctic: null,

  set: (key, value) =>
    set((state) => ({
      config: { ...state.config, [key]: value },
      // A deliberate case choice is never undone by a later theme change.
      caseBeforeArctic: key === "pcCase" ? null : state.caseBeforeArctic,
    })),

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
        caseBeforeArctic,
        config: {
          ...config,
          theme,
          pcCase,
          // Colours follow the theme; intensities and sync stay as chosen.
          lighting: { ...config.lighting, color: defaults.color, zones: defaults.zones },
        },
      };
    }),

  toggleAccessory: (id) =>
    set(({ config }) => ({
      config: { ...config, accessories: { ...config.accessories, [id]: !config.accessories[id] } },
    })),

  setLevel: (key, value) =>
    set(({ config }) => ({
      config: {
        ...config,
        lighting: { ...config.lighting, levels: { ...config.lighting.levels, [key]: value } },
      },
    })),

  setSync: (sync) =>
    set(({ config }) => ({ config: { ...config, lighting: { ...config.lighting, sync } } })),

  setColor: (color, zone) =>
    set(({ config }) => {
      const { lighting } = config;
      return {
        config: {
          ...config,
          lighting: lighting.sync
            ? { ...lighting, color }
            : { ...lighting, zones: { ...lighting.zones, [zone]: color } },
        },
      };
    }),

  setPower: (power) => set(({ config }) => ({ config: { ...config, power } })),
  replace: (config) => set({ config, caseBeforeArctic: null }),
  reset: () => set({ config: createDefaultSetup(), caseBeforeArctic: null }),
}));
