import * as THREE from "three";
import type { ThemeDef } from "@/data/themes";
import { BRAND, BRAND_SPACED } from "@/data/brand";
import { soundscape } from "@/audio/soundscape";
import type { ScreenId } from "@/types/setup";
import { seeded } from "../utils/random";
import { canvasTexture } from "./textures";

interface ScreenContext {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** 0 is the main display; 1 and 2 are side displays with companion content. */
  slot: number;
  /** Seconds since the screen was created. Only live presets use it. */
  time: number;
  theme: ThemeDef;
}

type DrawScreen = (s: ScreenContext) => void;

const MONO = "ui-monospace, Menlo, Consolas, monospace";
const SANS = "Helvetica, Arial, sans-serif";

function vertical(ctx: CanvasRenderingContext2D, h: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  return g;
}

const drawNebula: DrawScreen = ({ ctx, w, h, slot, theme }) => {
  const { accent, secondary } = theme.colors;
  ctx.fillStyle = vertical(ctx, h, [[0, "#06060c"], [0.55, "#0d0b1a"], [1, "#07070d"]]);
  ctx.fillRect(0, 0, w, h);
  const cx = w * (slot === 1 ? 0.1 : slot === 2 ? 0.9 : 0.55);
  const halo = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, h * 0.95);
  halo.addColorStop(0, accent);
  halo.addColorStop(0.4, "rgba(60,40,120,.35)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  const ribbons = 46;
  for (let i = 0; i < ribbons; i++) {
    const t = i / ribbons;
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, secondary);
    g.addColorStop(0.5, accent);
    g.addColorStop(1, secondary);
    ctx.strokeStyle = g;
    ctx.globalAlpha = 0.06 + 0.34 * Math.pow(Math.sin(t * Math.PI), 3);
    ctx.lineWidth = 1.2 + Math.sin(t * Math.PI) * 3.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const u = x / w + slot * 1.3;
      const y =
        h * 0.5 +
        Math.sin(u * 4.2 + t * 2.1) * h * 0.2 * (0.35 + t) +
        Math.cos(u * 2.4 - t * 3.6) * h * 0.16 +
        (t - 0.5) * h * 0.28;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
  const rnd = seeded(7 + slot);
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 110; i++) {
    ctx.globalAlpha = 0.1 + rnd() * 0.5;
    const r = rnd() * 1.4;
    ctx.fillRect(rnd() * w, rnd() * h, r, r);
  }
  ctx.globalAlpha = 1;
  if (slot === 0) {
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.textAlign = "center";
    ctx.font = `300 ${h * 0.15}px ${SANS}`;
    ctx.fillText("21:48", w / 2, h * 0.3);
    ctx.font = `400 ${h * 0.03}px ${SANS}`;
    ctx.globalAlpha = 0.7;
    ctx.fillText("Friday, late", w / 2, h * 0.36);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(10,10,18,.6)";
    const dw = h * 0.62;
    ctx.beginPath();
    ctx.roundRect(w / 2 - dw / 2, h * 0.89, dw, h * 0.075, h * 0.02);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 3 === 0 ? accent : i % 3 === 1 ? secondary : "rgba(255,255,255,.75)";
      ctx.beginPath();
      ctx.roundRect(w / 2 - dw / 2 + h * 0.025 + i * h * 0.0725, h * 0.903, h * 0.05, h * 0.05, h * 0.013);
      ctx.fill();
    }
  }
};

type Token = [string, string];
const C = { key: "#c792ea", fn: "#82aaff", str: "#c3e88d", num: "#f78c6c", base: "#d6deeb", dim: "#5c6773", type: "#7fdbca" };

const CODE: Token[][] = [
  [["import", C.key], [" { useFrame } ", C.base], ["from", C.key], [' "@react-three/fiber"', C.str]],
  [["import", C.key], [" { room, desk } ", C.base], ["from", C.key], [' "./room"', C.str]],
  [],
  [["export function", C.key], [" Workspace", C.fn], ["({ theme }: ", C.base], ["Props", C.type], [") {", C.base]],
  [["  const", C.key], [" light = ", C.base], ["useRef", C.fn], ["<", C.base], ["PointLight", C.type], [">(", C.base], ["null", C.num], [")", C.base]],
  [["  const", C.key], [" power = ", C.base], ["useSetup", C.fn], ["(s => s.power)", C.base]],
  [],
  [["  // ease the glow instead of snapping it", C.dim]],
  [["  useFrame", C.fn], ["((_, dt) => {", C.base]],
  [["    const", C.key], [" goal = power ? ", C.base], ["14", C.num], [" : ", C.base], ["0.4", C.num]],
  [["    light.current.intensity = ", C.base], ["damp", C.fn], ["(", C.base]],
  [["      light.current.intensity, goal, ", C.base], ["3.2", C.num], [", dt", C.base]],
  [["    )", C.base]],
  [["  })", C.base]],
  [],
  [["  return", C.key], [" (", C.base]],
  [["    <", C.base], ["Room", C.type], [" theme", C.fn], ["={theme}>", C.base]],
  [["      <", C.base], ["Desk", C.type], [" finish", C.fn], ["=", C.base], ['"walnut"', C.str], [" />", C.base]],
  [["      <", C.base], ["Display", C.type], [" count", C.fn], ["={", C.base], ["2", C.num], ["} />", C.base]],
  [["    </", C.base], ["Room", C.type], [">", C.base]],
  [["  )", C.base]],
  [["}", C.base]],
];

function codeLines(s: ScreenContext, x: number, y: number, size: number, lines: Token[][], start = 1): void {
  const { ctx } = s;
  ctx.textAlign = "left";
  ctx.font = `500 ${size}px ${MONO}`;
  lines.forEach((line, i) => {
    const ly = y + i * size * 1.62;
    ctx.fillStyle = "#39424e";
    ctx.fillText(String(start + i).padStart(2, " "), x, ly);
    let cx = x + size * 2.3;
    line.forEach(([text, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(text, cx, ly);
      cx += ctx.measureText(text).width;
    });
  });
}

const drawCode: DrawScreen = (s) => {
  const { ctx, w, h, slot, theme } = s;
  ctx.fillStyle = "#0d1017";
  ctx.fillRect(0, 0, w, h);
  if (slot === 1) {
    // Live preview beside the editor.
    ctx.fillStyle = "#161a23";
    ctx.fillRect(0, 0, w, h * 0.075);
    ctx.fillStyle = "#0a0c11";
    ctx.beginPath();
    ctx.roundRect(w * 0.16, h * 0.017, w * 0.6, h * 0.042, h * 0.02);
    ctx.fill();
    ctx.fillStyle = "#7d8794";
    ctx.font = `400 ${h * 0.024}px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText("localhost:3000", w * 0.46, h * 0.046);
    ctx.fillStyle = "#f2efe9";
    ctx.fillRect(0, h * 0.075, w, h);
    ctx.fillStyle = "#17181c";
    ctx.textAlign = "left";
    ctx.font = `600 ${h * 0.115}px ${SANS}`;
    ctx.fillText("Make room", w * 0.07, h * 0.29);
    ctx.fillText("for ideas.", w * 0.07, h * 0.41);
    ctx.fillStyle = theme.colors.accent;
    ctx.beginPath();
    ctx.roundRect(w * 0.07, h * 0.48, w * 0.2, h * 0.08, h * 0.04);
    ctx.fill();
    ["#d7cfc2", "#bfc7cc", "#cfc3d6"].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(w * (0.07 + i * 0.295), h * 0.63, w * 0.27, h * 0.3, h * 0.02);
      ctx.fill();
    });
    ctx.fillStyle = "#c9b79b";
    ctx.beginPath();
    ctx.roundRect(w * 0.56, h * 0.15, w * 0.37, h * 0.42, h * 0.03);
    ctx.fill();
    return;
  }
  const side = slot === 0 ? w * 0.17 : 0;
  ctx.fillStyle = "#0a0c12";
  ctx.fillRect(0, 0, side, h);
  ctx.fillStyle = "#12161f";
  ctx.fillRect(side, 0, w, h * 0.06);
  if (side) {
    ctx.font = `500 ${h * 0.025}px ${SANS}`;
    [BRAND, "  app", "  components", "    landing", "    studio", "  three", "    models", "    scene", "    animations", "  store", "  types", "package.json", "README.md"].forEach((name, i) => {
      ctx.fillStyle = i === 7 ? "#ffffff" : "#76808d";
      ctx.fillText(name, w * 0.015, h * (0.06 + i * 0.047));
    });
  }
  ctx.fillStyle = "#0d1017";
  ctx.fillRect(side, 0, w * 0.17, h * 0.06);
  ctx.fillStyle = theme.colors.accent;
  ctx.fillRect(side, 0, w * 0.17, h * 0.005);
  ctx.fillStyle = "#e3e8ef";
  ctx.font = `500 ${h * 0.025}px ${SANS}`;
  ctx.fillText(slot === 0 ? "Workspace.tsx" : "lighting.ts", side + w * 0.02, h * 0.04);
  codeLines(s, side + w * 0.018, h * 0.115, h * 0.0248, slot === 0 ? CODE : CODE.slice(3), slot === 0 ? 1 : 44);
  ctx.fillStyle = "rgba(255,255,255,.04)";
  ctx.fillRect(side, h * 0.457, w, h * 0.042);
  ctx.fillStyle = theme.colors.accent;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, h * 0.965, w, h * 0.035);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#0b0c10";
  ctx.font = `600 ${h * 0.021}px ${SANS}`;
  ctx.fillText("main    0 problems    TypeScript", w * 0.015, h * 0.989);
};

const SHELL = [
  "$ duskvora boot --profile studio",
  "  checking power rails ............ ok",
  "  cpu   16 cores     4.8 GHz ...... ok",
  "  gpu   24 GB        vertical ..... ok",
  "  ram   64 GB        dual ch. ..... ok",
  "  disk  4 TB         nvme ......... ok",
  "  loop  coolant      31.4 C ....... ok",
  "$ duskvora lights --sync off",
  "  zone desk      ready",
  "  zone pc        ready",
  "  zone keyboard  ready",
  "$ npm run build",
  "  compiled in 3.1s",
  "  19 routes, 0 errors",
  "$ git push",
  "  main -> main",
  "$ watch --interval 1 temps",
  "  cpu 41 C   gpu 38 C   loop 31 C",
  "  cpu 42 C   gpu 39 C   loop 31 C",
  "  cpu 41 C   gpu 38 C   loop 31 C",
];

const drawTerminal: DrawScreen = ({ ctx, w, h, slot, time, theme }) => {
  ctx.fillStyle = "#07090b";
  ctx.fillRect(0, 0, w, h);
  const size = h * 0.034;
  ctx.font = `500 ${size}px ${MONO}`;
  ctx.textAlign = "left";
  const visible = 22;
  const total = SHELL.length;
  const head = slot === 0 ? Math.floor(time * 2.2) : slot * 9;
  const count = Math.min(visible, head + 8);
  for (let i = 0; i < count; i++) {
    const text = SHELL[(Math.max(0, head + 8 - visible) + i) % total];
    const command = text.startsWith("$");
    ctx.fillStyle = command ? "#f3f5f7" : text.endsWith("ok") ? "#86e8b0" : "#8b98a5";
    ctx.fillText(text, w * 0.03, h * 0.075 + i * size * 1.24);
    if (command) {
      ctx.fillStyle = theme.colors.accent;
      ctx.fillText("$", w * 0.03, h * 0.075 + i * size * 1.24);
    }
  }
  if (slot === 0 && Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = theme.colors.accent;
    ctx.fillRect(w * 0.03, h * 0.075 + count * size * 1.24 - size * 0.8, size * 0.55, size);
  }
  if (w / h > 1.9 || slot !== 0) {
    // Scope trace fills the spare width.
    const x0 = slot === 0 ? w * 0.6 : w * 0.06;
    const ww = slot === 0 ? w * 0.36 : w * 0.88;
    const y0 = slot === 0 ? h * 0.2 : h * 0.86;
    ctx.strokeStyle = theme.colors.secondary;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const y = y0 + Math.sin(u * 26 + time * 3) * Math.sin(u * 3.1) * h * 0.08;
      if (i === 0) ctx.moveTo(x0, y);
      else ctx.lineTo(x0 + u * ww, y);
    }
    ctx.stroke();
  }
};

function ridge(ctx: CanvasRenderingContext2D, w: number, h: number, base: number, amp: number, seed: number, offset: number, color: string): void {
  const rnd = seeded(seed);
  const p = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6];
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 3) {
    const u = (x / h + offset) * 1.1;
    const n =
      Math.abs(Math.sin(u * 1.7 + p[0])) * 0.55 +
      Math.abs(Math.sin(u * 4.1 + p[1])) * 0.26 +
      Math.abs(Math.sin(u * 9.3 + p[2])) * 0.12 +
      Math.sin(u * 31 + p[3]) * 0.025;
    ctx.lineTo(x, h * base - n * h * amp);
  }
  ctx.lineTo(w, h);
  ctx.fill();
}

const drawGame: DrawScreen = ({ ctx, w, h, slot }) => {
  const offset = slot === 1 ? -1.8 : slot === 2 ? 1.8 : 0;
  ctx.fillStyle = vertical(ctx, h, [[0, "#1b1c4b"], [0.32, "#5f3b7d"], [0.55, "#d9687a"], [0.72, "#ffb27a"], [1, "#ffdca6"]]);
  ctx.fillRect(0, 0, w, h);
  const rnd = seeded(31 + slot);
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = rnd() * 0.7;
    ctx.fillRect(rnd() * w, rnd() * h * 0.35, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  if (slot === 0) {
    const sx = w * 0.62;
    const sy = h * 0.56;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, h * 0.5);
    g.addColorStop(0, "rgba(255,240,205,.95)");
    g.addColorStop(0.2, "rgba(255,205,150,.45)");
    g.addColorStop(1, "rgba(255,180,140,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff3d8";
    ctx.beginPath();
    ctx.arc(sx, sy, h * 0.105, 0, Math.PI * 2);
    ctx.fill();
  }
  ridge(ctx, w, h, 0.74, 0.3, 4, offset, "#b65a83");
  ridge(ctx, w, h, 0.82, 0.28, 9, offset * 1.3, "#7a3f78");
  ridge(ctx, w, h, 0.9, 0.24, 15, offset * 1.7, "#472a5f");
  ridge(ctx, w, h, 1.0, 0.2, 23, offset * 2.2, "#1d1638");
  if (slot === 0) {
    // A lone rider on the near ridge.
    ctx.fillStyle = "#0d0a20";
    const x = w * 0.3;
    const y = h * 0.83;
    ctx.beginPath();
    ctx.ellipse(x, y, h * 0.035, h * 0.018, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - h * 0.026, y, h * 0.006, h * 0.045);
    ctx.fillRect(x + h * 0.02, y, h * 0.006, h * 0.045);
    ctx.beginPath();
    ctx.moveTo(x + h * 0.02, y - h * 0.006);
    ctx.lineTo(x + h * 0.05, y - h * 0.045);
    ctx.lineTo(x + h * 0.064, y - h * 0.034);
    ctx.lineTo(x + h * 0.035, y + h * 0.008);
    ctx.fill();
    ctx.fillRect(x - h * 0.011, y - h * 0.057, h * 0.02, h * 0.05);
    ctx.beginPath();
    ctx.arc(x, y - h * 0.068, h * 0.013, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff8ee";
    ctx.textAlign = "left";
    ctx.font = `600 ${h * 0.08}px ${SANS}`;
    ctx.fillText("L O N G L I G H T", w * 0.06, h * 0.2);
    ctx.font = `400 ${h * 0.03}px ${SANS}`;
    ctx.globalAlpha = 0.8;
    ctx.fillText("Continue      New journey      Options", w * 0.062, h * 0.265);
    ctx.globalAlpha = 1;
  }
};

const drawDashboard: DrawScreen = ({ ctx, w, h, slot, time, theme }) => {
  const { accent, secondary } = theme.colors;
  ctx.fillStyle = "#0a0c11";
  ctx.fillRect(0, 0, w, h);
  const pad = h * 0.05;
  const label = (text: string, x: number, y: number, size = 0.026, color = "#7c8692") => {
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.font = `500 ${h * size}px ${SANS}`;
    ctx.fillText(text, x, y);
  };
  const panel = (x: number, y: number, pw: number, ph: number) => {
    ctx.fillStyle = "#12151d";
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, h * 0.022);
    ctx.fill();
  };
  const trace = (x: number, y: number, tw: number, th: number, color: string, seed: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90 + time * 0.08 + seed;
      const v = 0.5 + 0.22 * Math.sin(u * 14) + 0.14 * Math.sin(u * 37 + seed) + 0.08 * Math.sin(u * 71);
      const px = x + (i / 90) * tw;
      const py = y + th - v * th;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.lineTo(x + tw, y + th);
    ctx.lineTo(x, y + th);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  if (slot === 0) {
    const gw = (w - pad * 4) / 3;
    ["CPU", "GPU", "Memory"].forEach((name, i) => {
      const x = pad + i * (gw + pad);
      panel(x, pad, gw, h * 0.42);
      label(name, x + h * 0.035, pad + h * 0.055, 0.032, "#cfd6de");
      const v = [0.42, 0.66, 0.38][i] + Math.sin(time * 0.9 + i * 2) * 0.06;
      const cx = x + gw / 2;
      const cy = pad + h * 0.24;
      const r = h * 0.125;
      ctx.lineWidth = h * 0.022;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#20252f";
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
      ctx.stroke();
      ctx.strokeStyle = i === 1 ? secondary : accent;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * v));
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.font = `600 ${h * 0.075}px ${SANS}`;
      ctx.fillText(`${Math.round(v * 100)}`, cx, cy + h * 0.025);
    });
    const lw = (w - pad * 3) * 0.64;
    panel(pad, h * 0.52, lw, h * 0.43);
    label("Frame time", pad * 1.7, h * 0.58, 0.032, "#cfd6de");
    trace(pad * 1.7, h * 0.63, lw - pad * 1.4, h * 0.27, accent, 0.2);
    const x = pad * 2 + lw;
    const cw = w - x - pad;
    panel(x, h * 0.52, cw, h * 0.43);
    label("Cores", x + pad * 0.7, h * 0.58, 0.032, "#cfd6de");
    for (let i = 0; i < 16; i++) {
      const v = 0.3 + 0.5 * Math.abs(Math.sin(time * 0.7 + i * 1.7));
      const bw = (cw - pad * 1.4) / 16;
      ctx.fillStyle = i % 2 ? secondary : accent;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x + pad * 0.7 + i * bw, h * 0.9 - v * h * 0.26, bw * 0.62, v * h * 0.26);
    }
    ctx.globalAlpha = 1;
  } else {
    ["Coolant", "Network", "Power draw"].forEach((name, i) => {
      const y = pad + i * h * 0.31;
      panel(pad, y, w - pad * 2, h * 0.28);
      label(name, pad * 1.7, y + h * 0.055, 0.032, "#cfd6de");
      trace(pad * 1.7, y + h * 0.08, w - pad * 3.4, h * 0.17, i % 2 ? secondary : accent, i + slot * 2);
    });
  }
};

const drawMusic: DrawScreen = ({ ctx, w, h, slot, time, theme }) => {
  const { accent, secondary } = theme.colors;
  ctx.fillStyle = vertical(ctx, h, [[0, "#08090f"], [0.6, "#101220"], [1, "#090a10"]]);
  ctx.fillRect(0, 0, w, h);

  const energy = soundscape.getEnergy(time);
  const glow = ctx.createRadialGradient(w * 0.3, h * 0.45, 0, w * 0.3, h * 0.45, h * 0.75);
  glow.addColorStop(0, accent);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.22 + energy * 0.22;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  if (slot === 0) {
    // Album disc on the left.
    const cx = w * 0.22;
    const cy = h * 0.43;
    const r = h * 0.21;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.45);
    ctx.fillStyle = "#161822";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = h * 0.012;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.strokeStyle = secondary;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.46, Math.PI * 0.4, Math.PI * 1.85);
    ctx.stroke();
    ctx.fillStyle = "#e8ecf2";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Track info + progress bar.
    ctx.fillStyle = "#f4f6fa";
    ctx.textAlign = "left";
    ctx.font = `600 ${h * 0.056}px ${SANS}`;
    ctx.fillText("Midnight Telemetry", w * 0.38, h * 0.33);
    ctx.fillStyle = "#8a94a6";
    ctx.font = `400 ${h * 0.032}px ${SANS}`;
    ctx.fillText(`${BRAND} Sessions · 92 BPM`, w * 0.38, h * 0.39);

    const bx = w * 0.38;
    const bw = w * 0.52;
    const by = h * 0.46;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, h * 0.014, h * 0.007);
    ctx.fill();
    const prog = (time * 0.03) % 1;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw * prog, h * 0.014, h * 0.007);
    ctx.fill();
  }

  // Spectrum bars across bottom (full width on side monitors).
  const bars = slot === 0 ? 36 : 24;
  const x0 = slot === 0 ? w * 0.08 : w * 0.08;
  const span = slot === 0 ? w * 0.84 : w * 0.84;
  const baseY = slot === 0 ? h * 0.88 : h * 0.78;
  const maxH = slot === 0 ? h * 0.28 : h * 0.46;
  const step = span / bars;

  for (let i = 0; i < bars; i++) {
    const u = i / bars;
    const amp =
      0.18 +
      0.55 * Math.abs(Math.sin(time * 3.4 + i * 0.45 + slot)) * (0.55 + energy * 0.85) +
      0.22 * Math.abs(Math.cos(time * 5.2 - i * 0.28));
    const bh = Math.min(maxH, amp * maxH);
    ctx.fillStyle = i % 2 === 0 ? accent : secondary;
    ctx.globalAlpha = 0.72 + 0.28 * (1 - u * 0.3);
    ctx.beginPath();
    ctx.roundRect(x0 + i * step, baseY - bh, step * 0.68, bh, step * 0.25);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

const drawZen: DrawScreen = ({ ctx, w, h, slot, time, theme }) => {
  const { accent, secondary } = theme.colors;
  ctx.fillStyle = vertical(ctx, h, [[0, "#090b10"], [0.55, "#10131b"], [1, "#07080c"]]);
  ctx.fillRect(0, 0, w, h);

  // Soft horizon sine waves.
  for (let layer = 0; layer < 4; layer++) {
    ctx.strokeStyle = layer % 2 === 0 ? accent : secondary;
    ctx.globalAlpha = 0.14 + layer * 0.06;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 14) {
      const u = x / w + slot * 0.8;
      const y = h * (0.7 + layer * 0.04) + Math.sin(u * 4.5 + time * (0.4 + layer * 0.1) + layer) * h * 0.05;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (slot === 0) {
    const breathe = 0.85 + 0.15 * Math.sin(time * 0.9);
    const cx = w / 2;
    const cy = h * 0.42;
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = h * 0.008;
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.26 * breathe, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    ctx.fillStyle = "#f2f4f8";
    ctx.textAlign = "center";
    ctx.font = `300 ${h * 0.145}px ${SANS}`;
    ctx.fillText(`${hh}:${mm}`, cx, cy + h * 0.045);

    ctx.fillStyle = "#8a94a4";
    ctx.font = `500 ${h * 0.028}px ${MONO}`;
    ctx.fillText("DEEP FOCUS · BREATHE", cx, cy + h * 0.12);
  } else {
    ctx.fillStyle = "#cfd6e0";
    ctx.textAlign = "center";
    ctx.font = `500 ${h * 0.048}px ${SANS}`;
    ctx.fillText(slot === 1 ? "25:00" : "03 / 04", w / 2, h * 0.44);
    ctx.fillStyle = "#778190";
    ctx.font = `400 ${h * 0.026}px ${MONO}`;
    ctx.fillText(slot === 1 ? "SESSION TIMER" : "BLOCKS COMPLETE", w / 2, h * 0.52);
  }
};

const screens: Record<ScreenId, { draw: DrawScreen; live: boolean }> = {
  nebula: { draw: drawNebula, live: false },
  code: { draw: drawCode, live: false },
  terminal: { draw: drawTerminal, live: true },
  game: { draw: drawGame, live: false },
  dashboard: { draw: drawDashboard, live: true },
  music: { draw: drawMusic, live: true },
  zen: { draw: drawZen, live: true },
};

/** Colour the display throws onto the desk. */
export function screenGlow(screen: ScreenId, theme: ThemeDef): string {
  switch (screen) {
    case "nebula":
      return theme.colors.accent;
    case "code":
      return slightly(theme.colors.secondary);
    case "terminal":
      return "#7fb6a0";
    case "game":
      return "#ff9a82";
    case "dashboard":
      return theme.colors.secondary;
    case "music":
      return theme.colors.accent;
    case "zen":
      return slightly(theme.colors.accent);
  }
}

const slightly = (hex: string): string =>
  `#${new THREE.Color(hex).lerp(new THREE.Color("#c9d4e6"), 0.6).getHexString()}`;

/** One monitor's canvas. Redraws only when its content actually changes. */
export class ScreenTexture {
  readonly texture: THREE.CanvasTexture;
  readonly material: ReturnType<typeof createScreenMaterial>;
  private readonly ctx: CanvasRenderingContext2D | null;
  private time = 0;
  private sinceDraw = 0;
  private screen: ScreenId = "nebula";
  private theme: ThemeDef | null = null;

  constructor(
    private readonly w: number,
    private readonly h: number,
    private readonly slot: number,
  ) {
    this.texture = canvasTexture(w, h, () => undefined);
    this.texture.generateMipmaps = true;
    this.material = createScreenMaterial(this.texture);
    this.ctx = (this.texture.image as HTMLCanvasElement).getContext("2d");
  }

  show(screen: ScreenId, theme: ThemeDef): void {
    this.screen = screen;
    this.theme = theme;
    this.time = 0;
    this.redraw();
  }

  /** Advances live presets at a low fixed rate. */
  tick(dt: number): void {
    if (!screens[this.screen].live) return;
    this.time += dt;
    this.sinceDraw += dt;
    if (this.sinceDraw < 0.12) return;
    this.redraw();
  }

  drive(power: number, gain: number): void {
    this.material.uniforms.uPower.value = power;
    this.material.uniforms.uGain.value = gain;
  }

  dispose(): void {
    this.material.dispose();
    this.texture.dispose();
  }

  private redraw(): void {
    if (!this.ctx || !this.theme) return;
    this.sinceDraw = 0;
    this.ctx.save();
    screens[this.screen].draw({ ctx: this.ctx, w: this.w, h: this.h, slot: this.slot, time: this.time, theme: this.theme });
    this.ctx.restore();
    this.texture.needsUpdate = true;
  }
}

/** Draws a preset onto any 2D canvas; used for the picker thumbnails. */
export function paintScreen(canvas: HTMLCanvasElement, screen: ScreenId, theme: ThemeDef): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  screens[screen].draw({ ctx, w: canvas.width, h: canvas.height, slot: 0, time: 4, theme });
}

let boot: THREE.CanvasTexture | null = null;

function bootTexture(): THREE.CanvasTexture {
  boot ??= canvasTexture(1024, 576, (ctx, w, h) => {
    ctx.fillStyle = "#020204";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = `600 56px ${SANS}`;
    ctx.fillText(BRAND_SPACED, w / 2, h / 2 + 18);
  });
  return boot;
}

export function disposeBoot(): void {
  boot?.dispose();
  boot = null;
}

export type ScreenUniforms = {
  uMap: { value: THREE.Texture };
  uBoot: { value: THREE.Texture };
  uPower: { value: number };
  uGain: { value: number };
};

/** Display surface with a boot sequence driven by a single 0-1 power value. */
export function createScreenMaterial(map: THREE.Texture): THREE.ShaderMaterial & { uniforms: ScreenUniforms } {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uBoot: { value: bootTexture() },
      uPower: { value: 0 },
      uGain: { value: 1 },
    } satisfies ScreenUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uBoot;
      uniform float uPower;
      uniform float uGain;
      varying vec2 vUv;
      void main() {
        // 0.00-0.22 a line opens, 0.22-0.62 boot mark, 0.62-1.00 content.
        float open = smoothstep(0.0, 0.22, uPower);
        float content = smoothstep(0.62, 1.0, uPower);
        float half_ = max(0.004, open * 0.5);
        float mask = 1.0 - smoothstep(half_ - 0.004, half_, abs(vUv.y - 0.5));
        mask *= 1.0 - smoothstep(0.48 * min(1.0, uPower * 14.0), 0.5 * min(1.0, uPower * 14.0) + 0.001, abs(vUv.x - 0.5));
        vec3 logo = texture2D(uBoot, vUv).rgb * smoothstep(0.2, 0.34, uPower);
        float flash = (1.0 - smoothstep(0.05, 0.26, uPower)) * 1.6;
        vec3 image = texture2D(uMap, vUv).rgb;
        vec3 lit = mix(logo + flash, image, content) * uGain;
        float on = step(0.001, uPower);
        vec3 color = mix(vec3(0.004, 0.004, 0.006), lit, mask * on);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }) as THREE.ShaderMaterial & { uniforms: ScreenUniforms };
}
