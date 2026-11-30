"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useDesktop } from "@/hooks/useMedia";
import { useShortcuts } from "@/hooks/useShortcuts";
import { enterMode } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import { insets as cameraInsets } from "@/store/sceneApi";
import { readSharedConfig } from "@/utils/config";
import { Gallery } from "./gallery/Gallery";
import { About } from "./gallery/About";
import { Landing } from "./landing/Landing";
import { TopBar } from "./navigation/TopBar";
import { DemoOverlay } from "./showcase/DemoOverlay";
import { Showcase } from "./showcase/Showcase";
import { StudioLayout } from "./studio/StudioLayout";
import { SceneFallback, SceneGuard } from "./ui/SceneGuard";
import { Toast } from "./ui/Toast";

const SceneCanvas = dynamic(() => import("./studio/SceneCanvas"), { ssr: false });

let webgl: boolean | null = null;

function detectWebgl(): boolean {
  if (webgl === null) {
    const context = document.createElement("canvas").getContext("webgl2");
    webgl = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}

const noSubscription = () => () => undefined;

/** null while rendering on the server, then the real answer. */
const useWebgl = () => useSyncExternalStore<boolean | null>(noSubscription, detectWebgl, () => null);

/** Tells the camera how much of the canvas the interface is covering. */
function useCameraInsets(): void {
  const mode = useUi((state) => state.mode);
  const demo = useUi((state) => state.demo !== "idle");
  const leftOpen = useUi((state) => state.leftOpen);
  const rightOpen = useUi((state) => state.rightOpen);
  const sheetOpen = useUi((state) => state.sheetOpen);
  const desktop = useDesktop();

  useLayoutEffect(() => {
    const apply = () => {
      const { innerWidth: w, innerHeight: h } = window;
      let insets = { left: 0, right: 0, top: 0, bottom: 0 };
      if (!demo && mode === "discover") {
        insets = w >= 768 ? { ...insets, left: w * 0.42 } : { ...insets, bottom: h * 0.42 };
      } else if (!demo && mode === "studio") {
        insets = desktop
          ? { left: leftOpen ? 300 : 0, right: rightOpen ? 300 : 0, top: 30, bottom: 60 }
          : { left: 0, right: 0, top: 50, bottom: sheetOpen ? h * 0.38 + 150 : 150 };
      } else if (!demo && mode === "showcase") {
        insets = { ...insets, bottom: w >= 1024 ? 60 : 150 };
      }
      Object.assign(cameraInsets, insets);
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [mode, demo, leftOpen, rightOpen, sheetOpen, desktop]);
}

/** Applies a shared setup from the address bar, once. */
function useSharedSetup(): void {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const shared = readSharedConfig(window.location.search);
    if (shared.status === "ok") {
      useSetup.getState().replace(shared.config);
      enterMode("showcase");
      useUi.getState().notify("Shared setup loaded");
    } else if (shared.status === "invalid") {
      useUi.getState().notify("That share link is damaged, so the default setup is showing", "error");
    }
  }, []);
}

function LoadingVeil() {
  const ready = useUi((state) => state.sceneReady);
  return (
    <div aria-hidden={ready} className={`pointer-events-none absolute inset-0 z-[5] bg-bg transition-opacity duration-[1400ms] ${ready ? "opacity-0" : "opacity-100"}`}>
      {!ready && (
        <div role="status" className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-white/5">
          <div className="h-full w-[28%] bg-violet" style={{ animation: "load 1.2s ease-in-out infinite" }} />
          <span className="sr-only">Loading the room</span>
        </div>
      )}
    </div>
  );
}

export default function NexusApp() {
  const mode = useUi((state) => state.mode);
  const overlay = useUi((state) => state.overlay);
  const demo = useUi((state) => state.demo !== "idle");
  const capturing = useUi((state) => state.capturing);
  const supported = useWebgl();

  useCameraInsets();
  useSharedSetup();
  useShortcuts();

  return (
    <main className="fixed inset-0 overflow-hidden bg-bg select-none">
      <div className="absolute inset-0">
        {supported === true && (
          <SceneGuard>
            <SceneCanvas />
          </SceneGuard>
        )}
        {supported === false && (
          <SceneFallback message="NEXUS needs WebGL 2. Turn on hardware acceleration in your browser settings, or open it in a current version of Chrome, Edge, Firefox or Safari." />
        )}
      </div>
      <LoadingVeil />

      {supported !== false && !capturing && (
        <>
          {!demo && (
            <>
              <TopBar />
              {mode === "discover" && <Landing />}
              {mode === "studio" && <StudioLayout />}
              {mode === "showcase" && <Showcase />}
            </>
          )}
          {demo && <DemoOverlay />}
          {overlay === "gallery" && <Gallery />}
          {overlay === "about" && <About />}
          <Toast />
        </>
      )}
    </main>
  );
}
