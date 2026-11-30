import { flyTo, jumpTo } from "@/three/animations/cameraTransitions";
import { FOCUS_VIEWS, partView, PRESET_VIEWS, VIEWS } from "@/three/scene/camera";
import { COMPONENT_INFO } from "@/data/components";
import type { AppMode, CameraPreset, ComponentId, PcPartId, SetupConfig } from "@/types/setup";
import { buildShareUrl, loadConfig, saveConfig } from "@/utils/config";
import { useSetup } from "./setupStore";
import { useUi } from "./uiStore";

const ui = () => useUi.getState();
const setup = () => useSetup.getState();

/** Lets layout effects publish new panel insets before a view is fitted. */
const afterLayout = (run: () => void) => requestAnimationFrame(() => requestAnimationFrame(run));

const CLEARED = { selected: null, hovered: null, pcOpen: false, exploded: false, pcPart: null } as const;

export function enterMode(mode: AppMode): void {
  ui().patch({ mode, overlay: null, preset: "full", sheetOpen: false, ...CLEARED });
  const view = mode === "discover" ? VIEWS.landing : mode === "studio" ? VIEWS.full : VIEWS.showcase;
  afterLayout(() => flyTo(view, { duration: mode === "studio" ? 2.4 : 2.2 }));
}

export function goToPreset(preset: CameraPreset, duration = 1.8): void {
  ui().patch({ preset, ...CLEARED });
  void flyTo(PRESET_VIEWS[preset], { duration });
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
    rightOpen: true,
    sheetTab: "inspect",
    sheetOpen: true,
  });
  afterLayout(() => flyTo(FOCUS_VIEWS[id], { duration: 1.5 }));
}

export function exitFocus(): void {
  ui().patch({ ...CLEARED, preset: "full", rightTab: "lighting", sheetOpen: false });
  afterLayout(() => flyTo(VIEWS.full, { duration: 1.7 }));
}

export function openPc(): void {
  ui().patch({
    ...CLEARED,
    selected: "pcCase",
    preset: null,
    pcOpen: true,
    rightTab: "inspect",
    rightOpen: true,
    sheetTab: "inspect",
    sheetOpen: true,
  });
  afterLayout(() => flyTo(VIEWS.explore, { duration: 2 }));
}

export function closePc(): void {
  ui().patch({ pcOpen: false, exploded: false, pcPart: null });
  afterLayout(() => flyTo(FOCUS_VIEWS.pcCase, { duration: 1.9 }));
}

export function setExploded(exploded: boolean): void {
  ui().patch({ exploded, pcPart: null });
  afterLayout(() => flyTo(exploded ? VIEWS.exploded : VIEWS.explore, { duration: 1.9 }));
}

export function selectPart(part: PcPartId | null): void {
  ui().patch({ pcPart: part, rightTab: "inspect", rightOpen: true, sheetTab: "inspect", sheetOpen: true });
  const { exploded } = ui();
  const view = part
    ? partView(part, setup().config.pcCase, exploded)
    : exploded
      ? VIEWS.exploded
      : VIEWS.explore;
  afterLayout(() => flyTo(view, { duration: 1.3 }));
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

export { jumpTo };
