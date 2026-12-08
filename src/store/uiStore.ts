import { create } from "zustand";
import type {
  AppMode,
  CameraPreset,
  Category,
  ComponentId,
  Overlay,
  PcPartId,
  QualitySetting,
  QualityTier,
} from "@/types/setup";

export type RightTab = "inspect" | "lighting" | "summary";
export type SheetTab = "build" | "theme" | "lighting" | "summary" | "inspect";
export type DemoStatus = "idle" | "playing" | "paused" | "finished";

export interface Toast {
  id: number;
  message: string;
  tone: "info" | "error";
}

export interface CameraBookmark {
  position: [number, number, number];
  target: [number, number, number];
}

interface UiStore {
  mode: AppMode;
  overlay: Overlay;
  sceneReady: boolean;
  sceneFailed: string | null;
  /** 0-1 through the first load. */
  loadProgress: number;

  leftOpen: boolean;
  rightOpen: boolean;
  rightTab: RightTab;
  category: Category;
  /** Mobile bottom sheet. */
  sheetOpen: boolean;
  sheetTab: SheetTab;

  preset: CameraPreset | null;
  selected: ComponentId | null;
  hovered: ComponentId | null;

  pcOpen: boolean;
  exploded: boolean;
  pcPart: PcPartId | null;

  autoOrbit: boolean;
  audioEnabled: boolean;
  audioVolume: number;
  bookmarks: (CameraBookmark | null)[];

  demo: DemoStatus;
  demoStep: string;
  /** True while a screenshot is captured: hides all interface and overlays. */
  capturing: boolean;
  toast: Toast | null;

  quality: QualitySetting;
  autoTier: QualityTier;

  patch: (partial: Partial<Omit<UiStore, "patch" | "notify" | "dismissToast">>) => void;
  notify: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: () => void;
}

let toastId = 0;

export const useUi = create<UiStore>()((set) => ({
  mode: "discover",
  overlay: null,
  sceneReady: false,
  sceneFailed: null,
  loadProgress: 0.08,

  leftOpen: true,
  rightOpen: true,
  rightTab: "lighting",
  category: "desk",
  sheetOpen: false,
  sheetTab: "build",

  preset: "full",
  selected: null,
  hovered: null,

  pcOpen: false,
  exploded: false,
  pcPart: null,

  autoOrbit: false,
  audioEnabled: false,
  audioVolume: 65,
  bookmarks: [null, null, null],

  demo: "idle",
  demoStep: "",
  capturing: false,
  toast: null,

  quality: "auto",
  autoTier: "high",

  patch: (partial) => set(partial),
  notify: (message, tone = "info") => set({ toast: { id: ++toastId, message, tone } }),
  dismissToast: () => set({ toast: null }),
}));

export const selectTier = (state: UiStore): QualityTier =>
  state.quality === "auto" ? state.autoTier : state.quality;

export const isDemoActive = (state: UiStore): boolean => state.demo !== "idle";
