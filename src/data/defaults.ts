import type { LightingState, SetupConfig, ThemeId } from "@/types/setup";
import { THEMES } from "./themes";

export function lightingFor(theme: ThemeId): LightingState {
  const { rgb } = THEMES[theme];
  return {
    levels: { main: 50, deskLed: 50, pcRgb: 50, monitor: 50, ambient: 50 },
    sync: false,
    color: rgb.color,
    zones: { ...rgb.zones },
    mode: "steady",
  };
}

export function createDefaultSetup(): SetupConfig {
  return {
    theme: "cyberpunk",
    desk: "walnut",
    deskPose: "sit",
    pcCase: "black",
    buildTier: "creator",
    monitor: "dual",
    keyboard: "rgb",
    chair: "ergonomic",
    screen: "nebula",
    weather: "clear",
    accessories: {
      headphones: true,
      microphone: true,
      speakers: true,
      plant: true,
      lamp: true,
      decor: true,
      streamDeck: true,
      clock: true,
    },
    lighting: lightingFor("cyberpunk"),
    power: false,
  };
}
