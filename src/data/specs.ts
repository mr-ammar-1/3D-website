import type { AccessoryId, BuildTier, CaseId, ChairId, DeskId, DeskPose, KeyboardId, MonitorId, SetupConfig } from "@/types/setup";

const DESK_PRICE: Record<DeskId, number> = { walnut: 640, black: 580, oak: 610 };
const POSE_ADD: Record<DeskPose, number> = { sit: 0, stand: 280 };
const CASE_PRICE: Record<CaseId, number> = { black: 190, white: 210, compact: 240 };

const TIER_SPEC: Record<
  BuildTier,
  { label: string; price: number; watts: number; fps1440: number; cpu: string; gpu: string; ram: string; psu: string }
> = {
  starter: {
    label: "Starter",
    price: 1290,
    watts: 340,
    fps1440: 115,
    cpu: "8-Core 4.6 GHz",
    gpu: "12 GB GDDR6X",
    ram: "32 GB DDR5",
    psu: "750 W",
  },
  creator: {
    label: "Creator",
    price: 2290,
    watts: 490,
    fps1440: 165,
    cpu: "16-Core 5.1 GHz",
    gpu: "16 GB GDDR6X",
    ram: "64 GB DDR5",
    psu: "850 W",
  },
  flagship: {
    label: "Flagship",
    price: 3690,
    watts: 680,
    fps1440: 230,
    cpu: "24-Core 5.8 GHz",
    gpu: "24 GB GDDR7",
    ram: "128 GB DDR5",
    psu: "1000 W",
  },
};

const MONITOR_SPEC: Record<MonitorId, { price: number; watts: number }> = {
  single: { price: 420, watts: 42 },
  dual: { price: 820, watts: 84 },
  ultrawide: { price: 960, watts: 68 },
  triple: { price: 1230, watts: 126 },
};

const KEYBOARD_PRICE: Record<KeyboardId, number> = { black: 160, white: 170, rgb: 210 };
const CHAIR_PRICE: Record<ChairId, number> = { ergonomic: 540, gaming: 460, office: 390 };

const ACCESSORY_SPEC: Record<AccessoryId, { price: number; watts: number }> = {
  headphones: { price: 240, watts: 2 },
  microphone: { price: 180, watts: 4 },
  speakers: { price: 320, watts: 45 },
  streamDeck: { price: 150, watts: 5 },
  clock: { price: 85, watts: 3 },
  plant: { price: 75, watts: 0 },
  lamp: { price: 110, watts: 12 },
  decor: { price: 140, watts: 5 },
};

export interface SetupEstimate {
  totalPrice: number;
  peakWatts: number;
  recommendedPsu: number;
  fps1440: number;
  tier: (typeof TIER_SPEC)[BuildTier];
  breakdown: {
    pc: number;
    displays: number;
    furniture: number;
    peripherals: number;
  };
}

export function estimateSetup(config: SetupConfig): SetupEstimate {
  const tier = TIER_SPEC[config.buildTier];
  const mon = MONITOR_SPEC[config.monitor];

  const pc = CASE_PRICE[config.pcCase] + tier.price;
  const displays = mon.price;
  const furniture = DESK_PRICE[config.desk] + POSE_ADD[config.deskPose] + CHAIR_PRICE[config.chair];

  let peripherals = KEYBOARD_PRICE[config.keyboard];
  let accWatts = 0;
  for (const [id, on] of Object.entries(config.accessories) as [AccessoryId, boolean][]) {
    if (!on) continue;
    peripherals += ACCESSORY_SPEC[id].price;
    accWatts += ACCESSORY_SPEC[id].watts;
  }

  const totalPrice = pc + displays + furniture + peripherals;
  const peakWatts = tier.watts + mon.watts + accWatts + (config.keyboard === "rgb" ? 6 : 2);
  const recommendedPsu = Math.ceil((peakWatts * 1.35) / 50) * 50;
  // Extra displays slightly adjust rendered frame rate estimate.
  const displayLoad = config.monitor === "triple" ? 0.78 : config.monitor === "ultrawide" ? 0.86 : config.monitor === "dual" ? 0.92 : 1;
  const fps1440 = Math.round(tier.fps1440 * displayLoad);

  return {
    totalPrice,
    peakWatts,
    recommendedPsu,
    fps1440,
    tier,
    breakdown: { pc, displays, furniture, peripherals },
  };
}
