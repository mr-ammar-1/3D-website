"use client";

import { Component, type ReactNode } from "react";
import { useUi } from "@/store/uiStore";

export function SceneFallback({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div role="alert" className="absolute inset-0 grid place-items-center bg-bg px-6">
      <div className="max-w-[420px] text-center">
        <p className="text-[20px] font-semibold tracking-[-0.02em]">The room can&apos;t be drawn here</p>
        <p className="pt-2 text-[15px] leading-relaxed text-muted">{message}</p>
        {retry && (
          <button type="button" className="btn-ghost mt-5" onClick={retry}>Try again</button>
        )}
      </div>
    </div>
  );
}

interface State {
  error: string | null;
}

/** Catches renderer failures so the page explains itself instead of going blank. */
export class SceneGuard extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error.message : "Unknown error" };
  }

  componentDidCatch(error: unknown) {
    useUi.getState().patch({ sceneFailed: error instanceof Error ? error.message : "Unknown error" });
  }

  render() {
    if (this.state.error === null) return this.props.children;
    return <SceneFallback message={`Something went wrong while starting the 3D scene (${this.state.error}).`} retry={() => window.location.reload()} />;
  }
}
