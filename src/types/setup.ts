export const THEME_IDS = ["cyberpunk", "arctic", "sunset", "minimal"] as const;
export const DESK_IDS = ["walnut", "black", "oak"] as const;
export const CASE_IDS = ["black", "white", "compact"] as const;
export const MONITOR_IDS = ["single", "dual", "ultrawide", "triple"] as const;
export const KEYBOARD_IDS = ["black", "white", "rgb"] as const;
export const CHAIR_IDS = ["ergonomic", "gaming", "office"] as const;
export const SCREEN_IDS = ["nebula", "code", "terminal", "game", "dashboard"] as const;
export const ACCESSORY_IDS = [
  "headphones",
  "microphone",
  "speakers",
  "plant",
  "lamp",
  "decor",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];
export type DeskId = (typeof DESK_IDS)[number];
export type CaseId = (typeof CASE_IDS)[number];
export type MonitorId = (typeof MONITOR_IDS)[number];
export type KeyboardId = (typeof KEYBOARD_IDS)[number];
export type ChairId = (typeof CHAIR_IDS)[number];
export type ScreenId = (typeof SCREEN_IDS)[number];
export type AccessoryId = (typeof ACCESSORY_IDS)[number];

/** Slider keys. Every value is 0-100, where 50 is the theme's designed level. */
export const LIGHT_LEVELS = ["main", "deskLed", "pcRgb", "monitor", "ambient"] as const;
export type LightLevel = (typeof LIGHT_LEVELS)[number];

export const LIGHT_ZONES = ["desk", "pc", "keyboard"] as const;
export type LightZone = (typeof LIGHT_ZONES)[number];

export interface LightingState {
  levels: Record<LightLevel, number>;
  /** When true every zone uses `color`; otherwise each zone uses its own. */
  sync: boolean;
  color: string;
  zones: Record<LightZone, string>;
}

export interface SetupConfig {
  theme: ThemeId;
  desk: DeskId;
  pcCase: CaseId;
  monitor: MonitorId;
  keyboard: KeyboardId;
  chair: ChairId;
  screen: ScreenId;
  accessories: Record<AccessoryId, boolean>;
  lighting: LightingState;
  power: boolean;
}

export type AppMode = "discover" | "studio" | "showcase";
export type Overlay = null | "gallery" | "about";
export type Category = "desk" | "pcCase" | "monitor" | "keyboard" | "chair" | "accessories";

/** Anything in the room that can be clicked and inspected. */
export type ComponentId =
  | "desk"
  | "pcCase"
  | "monitor"
  | "keyboard"
  | "chair"
  | AccessoryId;

export type PcPartId =
  | "motherboard"
  | "cooler"
  | "gpu"
  | "ram"
  | "psu"
  | "storage"
  | "fans"
  | "radiator";

export type CameraPreset = "full" | "desk" | "pc" | "workspace";
export type QualityTier = "high" | "balanced" | "performance";
export type QualitySetting = "auto" | QualityTier;
