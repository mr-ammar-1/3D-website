import { BRAND_SLUG } from "@/data/brand";
import { useUi } from "@/store/uiStore";

type RenderFrame = () => void;

let renderFrame: RenderFrame | null = null;
let canvas: HTMLCanvasElement | null = null;
let setDpr: ((dpr: number | null) => void) | null = null;

export function registerRenderer(render: RenderFrame): () => void {
  renderFrame = render;
  return () => {
    if (renderFrame === render) renderFrame = null;
  };
}

export function registerCanvas(element: HTMLCanvasElement, dpr: (value: number | null) => void): () => void {
  canvas = element;
  setDpr = dpr;
  return () => {
    canvas = null;
    setDpr = null;
  };
}

const frames = (count: number) =>
  new Promise<void>((done) => {
    const step = (left: number) => requestAnimationFrame(() => (left > 1 ? step(left - 1) : done()));
    step(count);
  });

/**
 * Renders a clean frame and reads it back in the same task. The drawing buffer
 * is only guaranteed until the browser composites, so render and read must not
 * be separated.
 */
async function captureBlob(): Promise<Blob> {
  if (!canvas || !renderFrame) throw new Error("The 3D scene is not running");
  const element = canvas;
  const render = renderFrame;
  return new Promise((done, fail) => {
    render();
    element.toBlob((blob) => (blob ? done(blob) : fail(new Error("The browser returned no image"))), "image/png");
  });
}

export async function takeScreenshot(): Promise<void> {
  const { patch, notify, capturing } = useUi.getState();
  if (capturing) return;
  patch({ capturing: true });
  try {
    setDpr?.(Math.max(2, Math.min(window.devicePixelRatio, 2.5)));
    // Overlays unmount and the larger buffer allocates before the export frame.
    await frames(8);
    const blob = await captureBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${BRAND_SLUG}-setup-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    notify("Screenshot downloaded");
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown error";
    notify(`Screenshot failed: ${reason}. Your system's screen capture will still work`, "error");
  } finally {
    setDpr?.(null);
    patch({ capturing: false });
  }
}
