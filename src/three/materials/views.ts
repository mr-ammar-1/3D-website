import type * as THREE from "three";
import type { ThemeId } from "@/types/setup";
import { BRAND_SPACED } from "@/data/brand";
import { seeded } from "../utils/random";
import { canvasTexture } from "./textures";

type Ctx = CanvasRenderingContext2D;

function sky(ctx: Ctx, w: number, h: number, stops: [number, string][]): void {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

interface SkylineLayer {
  seed: number;
  base: number;
  min: number;
  max: number;
  color: string;
  windows?: string[];
  lit?: number;
}

function skyline(ctx: Ctx, w: number, h: number, layer: SkylineLayer): void {
  const rnd = seeded(layer.seed);
  let x = -20;
  while (x < w) {
    const bw = 34 + rnd() * 74;
    const bh = h * (layer.min + rnd() * (layer.max - layer.min));
    const y = h * layer.base - bh;
    ctx.fillStyle = layer.color;
    ctx.fillRect(x, y, bw, h);
    if (rnd() > 0.6) ctx.fillRect(x + bw * 0.45, y - 26, 3, 26);
    if (layer.windows) {
      for (let wy = y + 10; wy < h; wy += 11) {
        for (let wx = x + 6; wx < x + bw - 6; wx += 9) {
          if (rnd() < (layer.lit ?? 0.3)) {
            ctx.fillStyle = layer.windows[Math.floor(rnd() * layer.windows.length)];
            ctx.globalAlpha = 0.35 + rnd() * 0.65;
            ctx.fillRect(wx, wy, 4, 5);
            ctx.globalAlpha = 1;
          }
        }
      }
    }
    x += bw + (rnd() > 0.7 ? 10 : 0);
  }
}

const painters: Record<ThemeId, (ctx: Ctx, w: number, h: number) => void> = {
  cyberpunk: (ctx, w, h) => {
    sky(ctx, w, h, [[0, "#070817"], [0.45, "#1c1642"], [0.75, "#50307f"], [1, "#8a4a9c"]]);
    skyline(ctx, w, h, { seed: 3, base: 1, min: 0.3, max: 0.62, color: "#2a2058" });
    skyline(ctx, w, h, { seed: 12, base: 1, min: 0.2, max: 0.5, color: "#15122f", windows: ["#52d6ff", "#ff6fd8", "#ffe7b0", "#9b7bff"], lit: 0.22 });
    skyline(ctx, w, h, { seed: 44, base: 1.02, min: 0.1, max: 0.32, color: "#0a0918", windows: ["#ffe0a0", "#52d6ff", "#ff8fb8"], lit: 0.16 });
  },
  arctic: (ctx, w, h) => {
    sky(ctx, w, h, [[0, "#8fb8dc"], [0.5, "#c4dcee"], [1, "#f0f7fc"]]);
    const peaks: [string, number, number, number][] = [["#a9c3d8", 0.62, 0.3, 2], ["#c9dae7", 0.76, 0.26, 8], ["#e9f1f7", 0.94, 0.2, 5]];
    peaks.forEach(([color, base, amp, seed]) => {
      const rnd = seeded(seed);
      const p = [rnd() * 6, rnd() * 6, rnd() * 6];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const u = x / 150;
        ctx.lineTo(x, h * base - h * amp * (Math.abs(Math.sin(u + p[0])) * 0.7 + Math.abs(Math.sin(u * 2.7 + p[1])) * 0.3));
      }
      ctx.lineTo(w, h);
      ctx.fill();
    });
  },
  sunset: (ctx, w, h) => {
    sky(ctx, w, h, [[0, "#4b3a7a"], [0.35, "#c45f86"], [0.62, "#ff8d5c"], [0.82, "#ffc27a"], [1, "#ffe0a8"]]);
    const g = ctx.createRadialGradient(w * 0.4, h * 0.72, 0, w * 0.4, h * 0.72, h * 0.5);
    g.addColorStop(0, "rgba(255,246,214,1)");
    g.addColorStop(0.16, "rgba(255,226,170,.9)");
    g.addColorStop(1, "rgba(255,170,120,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    skyline(ctx, w, h, { seed: 21, base: 1, min: 0.14, max: 0.34, color: "#a8506a" });
    skyline(ctx, w, h, { seed: 33, base: 1, min: 0.05, max: 0.24, color: "#5c2d4c", windows: ["#ffd9a0"], lit: 0.1 });
  },
  minimal: (ctx, w, h) => {
    sky(ctx, w, h, [[0, "#d5dde4"], [0.6, "#e8ebec"], [1, "#f3f1ec"]]);
    skyline(ctx, w, h, { seed: 61, base: 1, min: 0.16, max: 0.4, color: "#cdd2d4" });
    skyline(ctx, w, h, { seed: 73, base: 1.02, min: 0.06, max: 0.24, color: "#b6bcbe", windows: ["#e4e8ea"], lit: 0.4 });
  },
};

const cache = new Map<string, THREE.CanvasTexture>();

/** View outside the window. Painted the first time a theme is used. */
export function windowView(theme: ThemeId): THREE.CanvasTexture {
  const key = `view:${theme}`;
  let texture = cache.get(key);
  if (!texture) {
    texture = canvasTexture(768, 576, painters[theme]);
    cache.set(key, texture);
  }
  return texture;
}

/** Framed prints for the back wall. */
export function artwork(kind: "arcs" | "grid"): THREE.CanvasTexture {
  const key = `art:${kind}`;
  let texture = cache.get(key);
  if (texture) return texture;
  texture = canvasTexture(512, 704, (ctx, w, h) => {
    ctx.fillStyle = kind === "arcs" ? "#e9e2d6" : "#14151b";
    ctx.fillRect(0, 0, w, h);
    if (kind === "arcs") {
      const colors = ["#1d1f2b", "#9b7bff", "#e46f51", "#f0b860", "#e9e2d6"];
      colors.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.62, w * (0.38 - i * 0.072), Math.PI, 0);
        ctx.fill();
      });
      ctx.fillStyle = "#1d1f2b";
      ctx.fillRect(w * 0.12, h * 0.62, w * 0.76, 8);
      ctx.beginPath();
      ctx.arc(w * 0.7, h * 0.2, w * 0.085, 0, Math.PI * 2);
      ctx.fillStyle = "#e46f51";
      ctx.fill();
      ctx.fillStyle = "#1d1f2b";
      ctx.font = "600 22px Helvetica, Arial, sans-serif";
      ctx.fillText("ROOM STUDIES", w * 0.12, h * 0.86);
      ctx.font = "400 17px Helvetica, Arial, sans-serif";
      ctx.fillText("Form, light and quiet", w * 0.12, h * 0.9);
    } else {
      const rnd = seeded(58);
      const n = 7;
      const s = (w * 0.76) / n;
      for (let y = 0; y < 9; y++) {
        for (let x = 0; x < n; x++) {
          const cx = w * 0.12 + x * s + s / 2;
          const cy = h * 0.1 + y * s + s / 2;
          ctx.strokeStyle = ["#52d6ff", "#9b7bff", "#f5f5f5", "#3a3d4a"][Math.floor(rnd() * 4)];
          ctx.lineWidth = 4;
          ctx.beginPath();
          const turn = Math.floor(rnd() * 4) * (Math.PI / 2);
          ctx.arc(cx - Math.cos(turn) * s * 0.5, cy - Math.sin(turn) * s * 0.5, s * 0.5, turn - Math.PI / 4, turn + Math.PI / 4);
          ctx.stroke();
          if (rnd() > 0.72) {
            ctx.fillStyle = ctx.strokeStyle;
            ctx.beginPath();
            ctx.arc(cx, cy, s * 0.14, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  });
  cache.set(key, texture);
  return texture;
}

/** Printed desk mat. */
export function deskMat(): THREE.CanvasTexture {
  let texture = cache.get("mat");
  if (texture) return texture;
  texture = canvasTexture(1024, 420, (ctx, w, h) => {
    ctx.fillStyle = "#15161b";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(155,160,180,.2)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 10) {
        const u = x / w;
        const y = h * (0.1 + i * 0.05) + Math.sin(u * 5 + i * 0.35) * 22 + Math.sin(u * 11 - i * 0.2) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(230,232,240,.55)";
    ctx.font = "600 18px Helvetica, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(BRAND_SPACED, w - 34, h - 28);
  });
  cache.set("mat", texture);
  return texture;
}

/** Component labels printed on PC parts. */
export function decal(text: string, fg: string, bg: string | null, w = 256, h = 64): THREE.CanvasTexture {
  const key = `decal:${text}:${fg}:${bg}:${w}x${h}`;
  let texture = cache.get(key);
  if (texture) return texture;
  texture = canvasTexture(w, h, (ctx) => {
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.round(h * 0.5)}px Helvetica, Arial, sans-serif`;
    ctx.fillText(text, w / 2, h / 2);
  });
  cache.set(key, texture);
  return texture;
}

export function disposeViews(): void {
  cache.forEach((texture) => texture.dispose());
  cache.clear();
}
