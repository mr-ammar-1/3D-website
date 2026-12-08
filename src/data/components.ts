import type { Category, ComponentId, PcPartId } from "@/types/setup";

export interface ComponentInfo {
  name: string;
  line: string;
  detail: string;
  category: Category;
}

export const COMPONENT_INFO: Record<ComponentId, ComponentInfo> = {
  desk: {
    name: "Desk",
    line: "The foundation of your setup.",
    detail: "A 220 cm top on a steel frame, with a raised shelf, a cable-free underside and an LED channel along the back edge.",
    category: "desk",
  },
  pcCase: {
    name: "PC case",
    line: "Power behind your experience.",
    detail: "A glass-sided build on its own pedestal. Open it to see every part, then take it apart.",
    category: "pcCase",
  },
  monitor: {
    name: "Monitor",
    line: "Your command center.",
    detail: "Slim-bezel panels that light the desk with whatever is on screen.",
    category: "monitor",
  },
  keyboard: {
    name: "Keyboard",
    line: "Precision in every interaction.",
    detail: "A tenkeyless layout with individually modelled keycaps and its own lighting zone.",
    category: "keyboard",
  },
  chair: {
    name: "Gaming chair",
    line: "Comfort built for long sessions.",
    detail: "Three silhouettes, from a mesh-backed ergonomic to a low office shell.",
    category: "chair",
  },
  headphones: {
    name: "Headphones",
    line: "Close out the room.",
    detail: "Over-ear, closed back, parked on a weighted stand.",
    category: "accessories",
  },
  microphone: {
    name: "Microphone",
    line: "Clear, close, out of the way.",
    detail: "A condenser capsule on a counterweighted boom arm.",
    category: "accessories",
  },
  speakers: {
    name: "Speakers",
    line: "Sound with some air in it.",
    detail: "A two-way bookshelf pair, angled toward the seat.",
    category: "accessories",
  },
  plant: {
    name: "Plants",
    line: "Something living in the room.",
    detail: "One on the desk and a tall one softening the far corner.",
    category: "accessories",
  },
  lamp: {
    name: "Desk lamp",
    line: "A warm pool of light.",
    detail: "An articulated arm with a real spotlight at the end of it.",
    category: "accessories",
  },
  decor: {
    name: "Decor",
    line: "The details that make it yours.",
    detail: "Books, objects and a mug, spread across the shelves and desk.",
    category: "accessories",
  },
  streamDeck: {
    name: "Macro pad",
    line: "Shortcuts at your fingertips.",
    detail: "A 15-key tactile studio controller angled right beside the keyboard.",
    category: "accessories",
  },
  clock: {
    name: "Desk clock",
    line: "Time without looking away.",
    detail: "A low-profile aluminum LED bar tucked neatly under the monitor shelf.",
    category: "accessories",
  },
};

export interface PcPartInfo {
  id: PcPartId;
  name: string;
  short: string;
  detail: string;
  specs: [string, string][];
}

export const PC_PARTS: PcPartInfo[] = [
  {
    id: "motherboard",
    name: "Motherboard",
    short: "Connects everything",
    detail: "Every part plugs into this board. It routes power and data between the processor, memory, graphics and storage.",
    specs: [["Format", "ATX"], ["Power stages", "16 + 2"], ["M.2 slots", "4"]],
  },
  {
    id: "cooler",
    name: "CPU cooler",
    short: "Pump and cold plate",
    detail: "Sits directly on the processor. A copper plate absorbs heat and the pump pushes warm coolant up to the radiator.",
    specs: [["Type", "Liquid"], ["Plate", "Copper"], ["Pump", "2,800 rpm"]],
  },
  {
    id: "gpu",
    name: "Graphics card",
    short: "Draws every frame",
    detail: "Thousands of small cores work in parallel to render images. Three fans push air through the heatsink behind them.",
    specs: [["Memory", "24 GB"], ["Cooling", "Triple fan"], ["Mount", "Vertical"]],
  },
  {
    id: "ram",
    name: "RAM modules",
    short: "Working memory",
    detail: "Holds what the system is using right now. Four matched modules let the processor read from two channels at once.",
    specs: [["Capacity", "64 GB"], ["Type", "DDR5"], ["Channels", "Dual"]],
  },
  {
    id: "psu",
    name: "Power supply",
    short: "Wall power to clean DC",
    detail: "Converts mains electricity into the steady low voltages each part needs, with headroom for sudden spikes.",
    specs: [["Output", "1000 W"], ["Cabling", "Modular"], ["Fan", "135 mm"]],
  },
  {
    id: "storage",
    name: "Storage drive",
    short: "Games, projects, system",
    detail: "Solid-state drives keep the operating system and files. With no moving parts they load large worlds in seconds.",
    specs: [["Capacity", "4 TB"], ["Type", "SSD"], ["Bays", "2"]],
  },
  {
    id: "fans",
    name: "Case fans",
    short: "Front in, rear out",
    detail: "Three front fans pull in cool air and one at the rear pushes warm air out, keeping a steady path across the parts.",
    specs: [["Count", "4"], ["Size", "120 mm"], ["Lighting", "Ring RGB"]],
  },
  {
    id: "radiator",
    name: "Cooling system",
    short: "Radiator and coolant loop",
    detail: "Warm coolant flows through thin fins in the roof. Two fans carry the heat out of the case before it returns to the pump.",
    specs: [["Radiator", "240 mm"], ["Fans", "2 × 120 mm"], ["Loop", "Closed"]],
  },
];

export const PC_PART_INFO = Object.fromEntries(PC_PARTS.map((part) => [part.id, part])) as Record<
  PcPartId,
  PcPartInfo
>;
