import type { LightZone, ThemeId } from "@/types/setup";

/**
 * A theme describes the whole environment: surfaces, every light in the room
 * (idle and powered levels), reflections, the view outside the window and the
 * default RGB colours.
 */
export interface ThemeDef {
  id: ThemeId;
  label: string;
  note: string;
  colors: {
    accent: string;
    secondary: string;
    wall: string;
    panel: string;
    slat: string;
    ceiling: string;
    floor: string;
    rug: string;
    trim: string;
    hemiSky: string;
    hemiGround: string;
    key: string;
    fill: string;
    moon: string;
  };
  levels: {
    /** Pairs are [idle, powered]. */
    hemiIdle: number;
    hemiOn: number;
    keyIdle: number;
    keyOn: number;
    fillIdle: number;
    fillOn: number;
    moonIdle: number;
    moonOn: number;
    envIdle: number;
    envOn: number;
    stripIdle: number;
    stripOn: number;
    /** Strength of LED light spilling over the walls. */
    wash: number;
    exposure: number;
    reflection: number;
    shadowRadius: number;
  };
  rgb: { color: string; zones: Record<LightZone, string> };
}

export const THEMES: Record<ThemeId, ThemeDef> = {
  cyberpunk: {
    id: "cyberpunk",
    label: "Cyberpunk",
    note: "Violet and cyan, deep shadows",
    colors: {
      accent: "#9b7bff",
      secondary: "#52d6ff",
      wall: "#343145",
      panel: "#272536",
      slat: "#3a3350",
      ceiling: "#201e2b",
      floor: "#34323f",
      rug: "#353146",
      trim: "#0f0f15",
      hemiSky: "#6a56c8",
      hemiGround: "#120f1e",
      key: "#cfc2ff",
      fill: "#52d6ff",
      moon: "#6f84ff",
    },
    levels: {
      hemiIdle: 0.34, hemiOn: 0.5,
      keyIdle: 5, keyOn: 13,
      fillIdle: 1.6, fillOn: 8,
      moonIdle: 16, moonOn: 14,
      envIdle: 0.3, envOn: 0.5,
      stripIdle: 0.26, stripOn: 1,
      wash: 1.1,
      exposure: 1.12,
      reflection: 1,
      shadowRadius: 3,
    },
    rgb: { color: "#9b7bff", zones: { desk: "#9b7bff", pc: "#52d6ff", keyboard: "#ff4fd0" } },
  },
  arctic: {
    id: "arctic",
    label: "Arctic",
    note: "Cool white, clean and bright",
    colors: {
      accent: "#8fd2ff",
      secondary: "#e6f4ff",
      wall: "#aebbc8",
      panel: "#c7d2dc",
      slat: "#b4c2cf",
      ceiling: "#c3ced8",
      floor: "#76838f",
      rug: "#95a3b1",
      trim: "#dfe7ee",
      hemiSky: "#cfe6ff",
      hemiGround: "#4a5868",
      key: "#eaf5ff",
      fill: "#9fd4ff",
      moon: "#a9d2ff",
    },
    levels: {
      hemiIdle: 0.16, hemiOn: 0.46,
      keyIdle: 1.1, keyOn: 4.6,
      fillIdle: 0.3, fillOn: 1.5,
      moonIdle: 5, moonOn: 11,
      envIdle: 0.12, envOn: 0.3,
      stripIdle: 0.2, stripOn: 0.9,
      wash: 0.42,
      exposure: 0.98,
      reflection: 0.6,
      shadowRadius: 6,
    },
    rgb: { color: "#8fd2ff", zones: { desk: "#8fd2ff", pc: "#e6f4ff", keyboard: "#8fd2ff" } },
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    note: "Amber and rose, soft shadows",
    colors: {
      accent: "#ff8a4c",
      secondary: "#ff5f95",
      wall: "#5a3b35",
      panel: "#472c29",
      slat: "#6a4331",
      ceiling: "#4a302b",
      floor: "#4a3027",
      rug: "#5b3531",
      trim: "#2a1917",
      hemiSky: "#ff9a78",
      hemiGround: "#3a1b1c",
      key: "#ffc596",
      fill: "#ff6f9b",
      moon: "#ff8d4a",
    },
    levels: {
      hemiIdle: 0.26, hemiOn: 0.44,
      keyIdle: 2, keyOn: 7,
      fillIdle: 0.8, fillOn: 3.2,
      moonIdle: 17, moonOn: 22,
      envIdle: 0.18, envOn: 0.34,
      stripIdle: 0.2, stripOn: 0.9,
      wash: 0.8,
      exposure: 1.0,
      reflection: 0.7,
      shadowRadius: 9,
    },
    rgb: { color: "#ff8a4c", zones: { desk: "#ff8a4c", pc: "#ff5f95", keyboard: "#ffb05c" } },
  },
  minimal: {
    id: "minimal",
    label: "Minimal",
    note: "Neutral grey, warm white",
    colors: {
      accent: "#ffe2bd",
      secondary: "#fff3e2",
      wall: "#a7a39d",
      panel: "#96918a",
      slat: "#8c765f",
      ceiling: "#b5b1ab",
      floor: "#75624f",
      rug: "#8a857e",
      trim: "#5d5953",
      hemiSky: "#fff4e6",
      hemiGround: "#57493b",
      key: "#fff0dc",
      fill: "#ffe3c2",
      moon: "#dfe8f5",
    },
    levels: {
      hemiIdle: 0.16, hemiOn: 0.42,
      keyIdle: 1.2, keyOn: 4.8,
      fillIdle: 0.3, fillOn: 1.1,
      moonIdle: 5, moonOn: 8,
      envIdle: 0.12, envOn: 0.28,
      stripIdle: 0.16, stripOn: 0.6,
      wash: 0.4,
      exposure: 0.98,
      reflection: 0.4,
      shadowRadius: 7,
    },
    rgb: { color: "#f4f1ea", zones: { desk: "#ffe2bd", pc: "#f4f1ea", keyboard: "#f4f1ea" } },
  },
};

export const THEME_LIST: ThemeDef[] = [
  THEMES.cyberpunk,
  THEMES.arctic,
  THEMES.sunset,
  THEMES.minimal,
];
