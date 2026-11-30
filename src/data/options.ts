import type {
  AccessoryId,
  CaseId,
  Category,
  ChairId,
  DeskId,
  KeyboardId,
  LightLevel,
  LightZone,
  MonitorId,
  ScreenId,
} from "@/types/setup";

export interface Option<T extends string> {
  id: T;
  label: string;
  note: string;
  /** Two-stop swatch used by the option control. */
  swatch: [string, string];
}

export const DESK_OPTIONS: Option<DeskId>[] = [
  { id: "walnut", label: "Dark walnut", note: "Oiled, open grain", swatch: ["#5d3c28", "#33201a"] },
  { id: "black", label: "Matte black", note: "Black-stained ash", swatch: ["#2a2b30", "#111216"] },
  { id: "oak", label: "White oak", note: "Pale, soft satin", swatch: ["#dcc39c", "#b5956a"] },
];

export const CASE_OPTIONS: Option<CaseId>[] = [
  { id: "black", label: "Black tower", note: "Mid-tower, tinted glass", swatch: ["#2c2e35", "#0d0e12"] },
  { id: "white", label: "White tower", note: "Mid-tower, clear glass", swatch: ["#f4f5f7", "#c3c8d0"] },
  { id: "compact", label: "Compact case", note: "Small form factor, slat front", swatch: ["#6d5844", "#23262c"] },
];

export const MONITOR_OPTIONS: Option<MonitorId>[] = [
  { id: "single", label: "Single 27-inch", note: "One focused display", swatch: ["#3c4152", "#11131a"] },
  { id: "dual", label: "Dual 27-inch", note: "Angled pair", swatch: ["#3c4152", "#11131a"] },
  { id: "ultrawide", label: "Ultrawide", note: "Curved 34-inch panel", swatch: ["#3c4152", "#11131a"] },
  { id: "triple", label: "Triple monitor", note: "Wraparound array", swatch: ["#3c4152", "#11131a"] },
];

export const KEYBOARD_OPTIONS: Option<KeyboardId>[] = [
  { id: "black", label: "Mechanical black", note: "Dark caps, soft backlight", swatch: ["#3a3c44", "#15161a"] },
  { id: "white", label: "Mechanical white", note: "Light caps, pale frame", swatch: ["#fafafa", "#cfd2d8"] },
  { id: "rgb", label: "RGB keyboard", note: "Lit caps, travelling wave", swatch: ["#9b7bff", "#52d6ff"] },
];

export const CHAIR_OPTIONS: Option<ChairId>[] = [
  { id: "ergonomic", label: "Black ergonomic", note: "Mesh back, headrest", swatch: ["#33353c", "#131418"] },
  { id: "gaming", label: "White gaming", note: "Bolstered bucket seat", swatch: ["#f3f3f3", "#b9bcc4"] },
  { id: "office", label: "Minimal office", note: "Low shell, wood trim", swatch: ["#8d8a84", "#a47a4f"] },
];

export const ACCESSORY_OPTIONS: { id: AccessoryId; label: string; note: string }[] = [
  { id: "headphones", label: "Headphones", note: "On a desk stand" },
  { id: "microphone", label: "Microphone", note: "Boom arm" },
  { id: "speakers", label: "Speakers", note: "Bookshelf pair" },
  { id: "plant", label: "Plants", note: "Desk and floor" },
  { id: "lamp", label: "Desk lamp", note: "Casts real light" },
  { id: "decor", label: "Decor", note: "Shelf and desk objects" },
];

export const SCREEN_OPTIONS: { id: ScreenId; label: string; note: string }[] = [
  { id: "nebula", label: "Drift", note: "Abstract wallpaper" },
  { id: "code", label: "Editor", note: "Developer workspace" },
  { id: "terminal", label: "Terminal", note: "Live shell" },
  { id: "game", label: "Horizon", note: "Game wallpaper" },
  { id: "dashboard", label: "Telemetry", note: "System dashboard" },
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "desk", label: "Desk" },
  { id: "pcCase", label: "PC case" },
  { id: "monitor", label: "Monitor" },
  { id: "keyboard", label: "Keyboard" },
  { id: "chair", label: "Chair" },
  { id: "accessories", label: "Extras" },
];

export const COLOR_PRESETS: { id: string; label: string; hex: string }[] = [
  { id: "violet", label: "Violet", hex: "#9b7bff" },
  { id: "cyan", label: "Cyan", hex: "#52d6ff" },
  { id: "blue", label: "Blue", hex: "#3d6bff" },
  { id: "magenta", label: "Magenta", hex: "#ff4fd0" },
  { id: "red", label: "Red", hex: "#ff3d4d" },
  { id: "green", label: "Green", hex: "#4dff9a" },
  { id: "white", label: "White", hex: "#f4f1ea" },
];

export const LEVEL_LABELS: Record<LightLevel, string> = {
  main: "Room light",
  deskLed: "Desk LED",
  pcRgb: "PC RGB",
  monitor: "Monitor",
  ambient: "Ambient",
};

export const ZONE_LABELS: Record<LightZone, string> = {
  desk: "Desk",
  pc: "PC",
  keyboard: "Keyboard",
};

export function labelOf<T extends string>(options: { id: T; label: string }[], id: T): string {
  return options.find((option) => option.id === id)?.label ?? id;
}
