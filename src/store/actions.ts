import { COMPONENT_INFO } from "@/data/components";
import type { AppMode, CameraPreset, ComponentId, PcPartId, SetupConfig } from "@/types/setup";
import { buildShareUrl, loadConfig, saveConfig } from "@/utils/config";
import { scene, type Shot } from "./sceneApi";
import { useSetup } from "./setupStore";
import { useUi } from "./uiStore";

const ui = () => useUi.getState();
const setup = () => useSetup.getState();

/** Lets layout effects publish new panel insets before a view is fitted. */
const afterLayout = (run: () => void) => requestAnimationFrame(() => requestAnimationFrame(run));

/** Narrow desktops show one side panel at a time, so the room stays visible. */
const compact = () => window.innerWidth < 1200;
const showDetails = () => ({ rightOpen: true, leftOpen: compact() ? false : ui().leftOpen });

const CLEARED = { selected: null, hovered: null, pcOpen: false, exploded: false, pcPart: null } as const;

export function enterMode(mode: AppMode): void {
  ui().patch({ mode, overlay: null, preset: "full", sheetOpen: false, ...CLEARED });
  if (compact() && ui().leftOpen) ui().patch({ rightOpen: false });
  const name = mode === "discover" ? "landing" : mode === "studio" ? "full" : "showcase";
  afterLayout(() => scene.fly({ kind: "view", name }, mode === "studio" ? 2.4 : 2.2));
}

export function goToPreset(preset: CameraPreset, duration = 1.8): void {
  ui().patch({ preset, ...CLEARED });
  scene.fly({ kind: "preset", preset }, duration);
}

export function resetCamera(): void {
  goToPreset("full");
}

export function focusComponent(id: ComponentId): void {
  ui().patch({
    ...CLEARED,
    selected: id,
    preset: null,
    category: COMPONENT_INFO[id].category,
    rightTab: "inspect",
    ...showDetails(),
    sheetTab: "inspect",
    sheetOpen: true,
  });
  afterLayout(() => scene.fly({ kind: "focus", id }, 1.5));
}

export function exitFocus(): void {
  ui().patch({ ...CLEARED, preset: "full", rightTab: "lighting", sheetOpen: false });
  afterLayout(() => scene.fly({ kind: "view", name: "full" }, 1.7));
}

export function openPc(): void {
  ui().patch({
    ...CLEARED,
    selected: "pcCase",
    preset: null,
    pcOpen: true,
    rightTab: "inspect",
    ...showDetails(),
    sheetTab: "inspect",
    sheetOpen: true,
  });
  afterLayout(() => scene.fly({ kind: "view", name: "explore" }, 2));
}

export function closePc(): void {
  ui().patch({ pcOpen: false, exploded: false, pcPart: null });
  afterLayout(() => scene.fly({ kind: "focus", id: "pcCase" }, 1.9));
}

export function setExploded(exploded: boolean): void {
  ui().patch({ exploded, pcPart: null });
  afterLayout(() => scene.fly({ kind: "view", name: exploded ? "exploded" : "explore" }, 1.9));
}

export function selectPart(part: PcPartId | null): void {
  ui().patch({ pcPart: part, rightTab: "inspect", ...showDetails(), sheetTab: "inspect", sheetOpen: true });
  const { exploded } = ui();
  const shot: Shot = part
    ? { kind: "part", part, pcCase: setup().config.pcCase, exploded }
    : { kind: "view", name: exploded ? "exploded" : "explore" };
  afterLayout(() => scene.fly(shot, 1.3));
}

export function togglePower(): void {
  setup().setPower(!setup().config.power);
}

export function save(): void {
  if (saveConfig(setup().config)) ui().notify("Setup saved on this device");
  else ui().notify("This browser is blocking storage, so the setup was not saved", "error");
}

export function load(): void {
  const result = loadConfig();
  if (result.status === "ok") {
    setup().replace(result.config);
    ui().notify("Saved setup loaded");
  } else if (result.status === "empty") {
    ui().notify("No saved setup yet. Save one first", "error");
  } else {
    ui().notify("The saved setup could not be read", "error");
  }
}

export function reset(): void {
  setup().reset();
  ui().notify("Back to the original setup");
}

export function applyConfig(config: SetupConfig): void {
  setup().replace(structuredClone(config));
}

export async function share(): Promise<void> {
  const url = buildShareUrl(setup().config);
  try {
    await navigator.clipboard.writeText(url);
    ui().notify("Share link copied");
  } catch {
    // Clipboard access can be denied; the address bar still carries the link.
    window.history.replaceState(null, "", url);
    ui().notify("Copy was blocked, so the link is in the address bar");
  }
}
