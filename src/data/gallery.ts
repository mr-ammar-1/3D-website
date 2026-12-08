import type { StaticImageData } from "next/image";
import nightShift from "@/assets/gallery/night-shift.jpg";
import whiteOut from "@/assets/gallery/white-out.jpg";
import goldenHour from "@/assets/gallery/golden-hour.jpg";
import quietDesk from "@/assets/gallery/quiet-desk.jpg";
import redline from "@/assets/gallery/redline.jpg";
import type { SetupConfig } from "@/types/setup";
import { createDefaultSetup, lightingFor } from "./defaults";

export interface GalleryEntry {
  id: string;
  name: string;
  note: string;
  image: StaticImageData;
  config: SetupConfig;
}

const base = createDefaultSetup();

export const GALLERY: GalleryEntry[] = [
  {
    id: "night-shift",
    name: "Night Shift",
    note: "Dual displays, violet and cyan",
    image: nightShift,
    config: { ...base, power: true },
  },
  {
    id: "white-out",
    name: "White Out",
    note: "Triple array, all-white hardware",
    image: whiteOut,
    config: {
      ...base,
      theme: "arctic",
      desk: "oak",
      pcCase: "white",
      monitor: "triple",
      keyboard: "white",
      chair: "gaming",
      screen: "dashboard",
      lighting: lightingFor("arctic"),
      power: true,
    },
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    note: "Curved ultrawide, warm walnut",
    image: goldenHour,
    config: {
      ...base,
      theme: "sunset",
      desk: "walnut",
      pcCase: "compact",
      monitor: "ultrawide",
      keyboard: "black",
      chair: "office",
      screen: "game",
      lighting: lightingFor("sunset"),
      power: true,
    },
  },
  {
    id: "quiet-desk",
    name: "Quiet Desk",
    note: "One screen, nothing extra",
    image: quietDesk,
    config: {
      ...base,
      theme: "minimal",
      desk: "oak",
      pcCase: "compact",
      monitor: "single",
      keyboard: "white",
      chair: "office",
      screen: "code",
      accessories: {
        headphones: false,
        microphone: false,
        speakers: false,
        plant: true,
        lamp: true,
        decor: true,
        streamDeck: false,
        clock: true,
      },
      lighting: lightingFor("minimal"),
      power: true,
    },
  },
  {
    id: "redline",
    name: "Redline",
    note: "Synced red, stealth black",
    image: redline,
    config: {
      ...base,
      desk: "black",
      monitor: "ultrawide",
      screen: "terminal",
      lighting: {
        levels: { main: 30, deskLed: 70, pcRgb: 75, monitor: 45, ambient: 40 },
        sync: true,
        color: "#ff3d4d",
        zones: { desk: "#ff3d4d", pc: "#ff3d4d", keyboard: "#ff3d4d" },
        mode: "pulse",
      },
      power: true,
    },
  },
];
