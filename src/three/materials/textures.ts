import * as THREE from "three";
import { seeded } from "../utils/random";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTexture(w: number, h: number, draw: Draw, color = true): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function tiled(texture: THREE.CanvasTexture, perMetreX: number, perMetreY: number): THREE.CanvasTexture {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(perMetreX, perMetreY);
  return texture;
}

/** Long-grain wood. `contrast` scales how strongly the grain reads. */
function drawWood(base: string, dark: string, light: string, seed: number, contrast: number): Draw {
  return (ctx, w, h) => {
    const rnd = seeded(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const y = rnd() * h;
      const amp = 1 + rnd() * 7;
      const phase = rnd() * Math.PI * 2;
      ctx.strokeStyle = rnd() > 0.42 ? dark : light;
      ctx.globalAlpha = (0.04 + rnd() * 0.2) * contrast;
      ctx.lineWidth = 0.5 + rnd() * 2.4;
      ctx.beginPath();
      // One full period across the tile keeps the edges seamless.
      for (let x = 0; x <= w; x += 8) {
        const t = (x / w) * Math.PI * 2;
        const yy = y + Math.sin(t + phase) * amp + Math.sin(t * 3 + phase * 2) * amp * 0.25;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 1400; i++) {
      ctx.globalAlpha = 0.16 * contrast * rnd();
      ctx.fillStyle = dark;
      ctx.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 26, 0.8);
    }
    ctx.globalAlpha = 1;
  };
}

function drawWeave(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, w, h);
  const n = 16;
  const s = w / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const over = (x + y) % 2 === 0;
      const g = over
        ? ctx.createLinearGradient(x * s, 0, (x + 1) * s, 0)
        : ctx.createLinearGradient(0, y * s, 0, (y + 1) * s);
      g.addColorStop(0, "#4a4a4a");
      g.addColorStop(0.5, over ? "#d8d8d8" : "#b0b0b0");
      g.addColorStop(1, "#4a4a4a");
      ctx.fillStyle = g;
      ctx.fillRect(x * s, y * s, s, s);
    }
  }
}

function drawMesh(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#000";
  const n = 8;
  const s = w / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      ctx.beginPath();
      ctx.ellipse((x + (y % 2 ? 0.5 : 0) + 0.25) * s, (y + 0.5) * s, s * 0.3, s * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawNoise(seed: number, low: number, high: number, grain: number): Draw {
  return (ctx, w, h) => {
    const rnd = seeded(seed);
    const mid = (low + high) / 2;
    ctx.fillStyle = `rgb(${mid},${mid},${mid})`;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < grain; i++) {
      const v = Math.round(low + rnd() * (high - low));
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      const r = 1 + rnd() * 5;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

/** Greyscale floor boards; tinted by the theme's floor colour. */
function drawPlanks(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const rnd = seeded(91);
  const rows = 8;
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const split = w * (0.25 + rnd() * 0.5);
    for (const [x0, x1] of [[0, split], [split, w]] as const) {
      const v = 188 + Math.round(rnd() * 46);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x0, r * rh, x1 - x0, rh);
      for (let i = 0; i < 46; i++) {
        ctx.globalAlpha = 0.05 + rnd() * 0.11;
        ctx.fillStyle = rnd() > 0.5 ? "#555" : "#fff";
        const len = 20 + rnd() * 120;
        ctx.fillRect(x0 + rnd() * Math.max(1, x1 - x0 - len), r * rh + rnd() * rh, len, 0.6 + rnd() * 1.4);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(0,0,0,.6)";
      ctx.fillRect(x0, r * rh, 1.6, rh);
    }
    ctx.fillStyle = "rgba(0,0,0,.6)";
    ctx.fillRect(0, r * rh, w, 1.6);
  }
}

function drawRug(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const rnd = seeded(17);
  ctx.fillStyle = "#d4d4d4";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) {
    const v = 150 + Math.round(rnd() * 100);
    ctx.fillStyle = `rgba(${v},${v},${v},.5)`;
    ctx.fillRect(rnd() * w, rnd() * h, 1.5, 3.5);
  }
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = "rgba(0,0,0,.22)";
  ctx.lineWidth = 9;
  for (let i = -6; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 90, h - 40);
    ctx.lineTo(i * 90 + h - 80, 40);
    ctx.stroke();
  }
  // Keep the pattern inside the border.
  ctx.fillStyle = "#c8c8c8";
  ctx.fillRect(0, 0, w, 24);
  ctx.fillRect(0, h - 24, w, 24);
  ctx.fillRect(0, 0, 24, h);
  ctx.fillRect(w - 24, 0, 24, h);
}

function drawBrushed(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const rnd = seeded(5);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y++) {
    const v = 105 + Math.round(rnd() * 46);
    ctx.fillStyle = `rgba(${v},${v},${v},.7)`;
    ctx.fillRect(0, y, w, 1);
  }
}

/** Bright along the bottom edge, fading up. Stands in for light bouncing off a wall. */
function drawWash(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = 1 - y / (h - 1);
      const u = (x / (w - 1)) * 2 - 1;
      const edge = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.2)), 1.2);
      const fall = Math.pow(1 - v, 2.6);
      const o = (y * w + x) * 4;
      image.data[o] = image.data[o + 1] = image.data[o + 2] = 255;
      image.data[o + 3] = Math.round(255 * edge * fall);
    }
  }
  ctx.putImageData(image, 0, 0);
}

function drawRadial(power: number): Draw {
  return (ctx, w, h) => {
    const image = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = (x / (w - 1)) * 2 - 1;
        const v = (y / (h - 1)) * 2 - 1;
        const a = Math.pow(Math.max(0, 1 - Math.hypot(u, v)), power);
        const o = (y * w + x) * 4;
        image.data[o] = image.data[o + 1] = image.data[o + 2] = 255;
        image.data[o + 3] = Math.round(255 * a);
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}

/** Soft rounded-box falloff for contact shadows. */
function drawBoxShadow(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = Math.max(0, Math.abs((x / (w - 1)) * 2 - 1) - 0.45) / 0.55;
      const v = Math.max(0, Math.abs((y / (h - 1)) * 2 - 1) - 0.45) / 0.55;
      const a = Math.pow(Math.max(0, 1 - Math.hypot(u, v)), 1.8);
      image.data[(y * w + x) * 4 + 3] = Math.round(255 * a);
    }
  }
  ctx.putImageData(image, 0, 0);
}

const builders = {
  walnut: () => tiled(canvasTexture(1024, 512, drawWood("#5f3e29", "#26130b", "#916444", 3, 1)), 0.8, 1.6),
  blackAsh: () => tiled(canvasTexture(1024, 512, drawWood("#1c1d21", "#08090b", "#3a3c43", 8, 0.8)), 0.8, 1.6),
  oak: () => tiled(canvasTexture(1024, 512, drawWood("#cdb087", "#8d6b42", "#efdcbd", 13, 0.75)), 0.8, 1.6),
  woodBump: () => tiled(canvasTexture(1024, 512, drawWood("#808080", "#202020", "#e0e0e0", 3, 1), false), 0.8, 1.6),
  slatWood: () => tiled(canvasTexture(512, 512, drawWood("#d8d8d8", "#7a7a7a", "#ffffff", 21, 0.9)), 1.4, 1.4),
  weave: () => tiled(canvasTexture(256, 256, drawWeave, false), 14, 14),
  mesh: () => tiled(canvasTexture(128, 128, drawMesh, false), 16, 16),
  plaster: () => tiled(canvasTexture(512, 512, drawNoise(40, 108, 150, 9000), false), 0.9, 0.9),
  smudge: () => tiled(canvasTexture(512, 512, drawNoise(77, 120, 215, 1400), false), 0.5, 0.5),
  planks: () => tiled(canvasTexture(1024, 1024, drawPlanks), 0.55, 0.55),
  rug: () => canvasTexture(1024, 768, drawRug),
  brushed: () => tiled(canvasTexture(64, 256, drawBrushed, false), 3, 3),
  wash: () => canvasTexture(128, 128, drawWash),
  glow: () => canvasTexture(128, 128, drawRadial(2.2)),
  boxShadow: () => canvasTexture(128, 128, drawBoxShadow),
} satisfies Record<string, () => THREE.CanvasTexture>;

export type TextureName = keyof typeof builders;

const cache = new Map<TextureName, THREE.CanvasTexture>();

export function tex(name: TextureName): THREE.CanvasTexture {
  let texture = cache.get(name);
  if (!texture) {
    texture = builders[name]();
    cache.set(name, texture);
  }
  return texture;
}

/** Builds every procedural texture. */
export const allTextures = (): THREE.CanvasTexture[] => (Object.keys(builders) as TextureName[]).map(tex);

export function disposeTextures(): void {
  cache.forEach((texture) => texture.dispose());
  cache.clear();
}
