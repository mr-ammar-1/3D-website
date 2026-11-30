"use client";

import { ChevronDown, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from "lucide-react";
import type { ReactNode } from "react";
import { useDesktop } from "@/hooks/useMedia";
import { useUi, type RightTab, type SheetTab } from "@/store/uiStore";
import { IconButton, Segmented } from "../ui/controls";
import { CameraControls, SystemStatus } from "./CameraControls";
import { CustomizationPanel } from "./CustomizationPanel";
import { LightingPanel } from "./LightingPanel";
import { ObjectInspector } from "./ObjectInspector";
import { SetupSummary } from "./SetupSummary";
import { ThemeSelector } from "./ThemeSelector";

function SidePanel({ side, open, title, onToggle, header, children }: {
  side: "left" | "right";
  open: boolean;
  title: string;
  onToggle: () => void;
  header?: ReactNode;
  children: ReactNode;
}) {
  const left = side === "left";
  const Close = left ? PanelLeftClose : PanelRightClose;
  const Open = left ? PanelLeftOpen : PanelRightOpen;
  return (
    <>
      <aside
        aria-label={title}
        inert={!open}
        className={`glass absolute top-[76px] z-20 flex max-h-[calc(100svh-178px)] w-[292px] flex-col rounded-[20px] transition-[transform,opacity] duration-500 ease-out-soft ${left ? "left-4" : "right-4"} ${open ? "" : `pointer-events-none opacity-0 ${left ? "-translate-x-[110%]" : "translate-x-[110%]"}`}`}
      >
        <div className={`flex items-center gap-2 p-2 ${left ? "justify-between pl-4" : ""}`}>
          {left && <h2 className="text-[14px] font-semibold tracking-[-0.01em]">{title}</h2>}
          {header && <div className="min-w-0 flex-1">{header}</div>}
          <IconButton label={`Hide ${title.toLowerCase()}`} onClick={onToggle}>
            <Close size={17} strokeWidth={1.6} />
          </IconButton>
        </div>
        <div className="scroll-slim min-h-0 overflow-y-auto px-3 pb-3">{children}</div>
      </aside>
      {!open && (
        <div className={`glass enter-fade absolute top-[76px] z-20 rounded-[14px] p-1 ${left ? "left-4" : "right-4"}`}>
          <IconButton label={`Show ${title.toLowerCase()}`} onClick={onToggle}>
            <Open size={17} strokeWidth={1.6} />
          </IconButton>
        </div>
      )}
    </>
  );
}

const RIGHT_TABS: { id: RightTab; label: string }[] = [
  { id: "inspect", label: "Inspect" },
  { id: "lighting", label: "Light" },
  { id: "summary", label: "Setup" },
];

function DesktopPanels() {
  const { leftOpen, rightOpen, rightTab, patch } = useUi();
  return (
    <>
      <SidePanel side="left" title="Build" open={leftOpen} onToggle={() => patch({ leftOpen: !leftOpen })}>
        <CustomizationPanel />
      </SidePanel>
      <SidePanel
        side="right"
        title="Details"
        open={rightOpen}
        onToggle={() => patch({ rightOpen: !rightOpen })}
        header={<Segmented label="Details panel" value={rightTab} options={RIGHT_TABS} onChange={(tab) => patch({ rightTab: tab })} />}
      >
        <div key={rightTab} className="enter-fade pt-1">
          {rightTab === "inspect" && <ObjectInspector />}
          {rightTab === "lighting" && <LightingPanel />}
          {rightTab === "summary" && <SetupSummary />}
        </div>
      </SidePanel>
    </>
  );
}

const SHEET_TABS: { id: SheetTab; label: string }[] = [
  { id: "build", label: "Build" },
  { id: "theme", label: "Theme" },
  { id: "lighting", label: "Light" },
  { id: "inspect", label: "Inspect" },
  { id: "summary", label: "Setup" },
];

function BottomSheet() {
  const { sheetOpen, sheetTab, patch } = useUi();
  return (
    <section aria-label="Customise" className="glass pointer-events-auto w-full rounded-t-[22px] border-b-0 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center gap-1 p-2">
        <div role="tablist" aria-label="Customise" className="grid min-w-0 flex-1 grid-cols-5">
          {SHEET_TABS.map(({ id, label }) => {
            const on = sheetOpen && sheetTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => patch({ sheetTab: id, sheetOpen: !(on && sheetOpen) })}
                className={`min-h-11 rounded-[13px] text-[13px] font-medium transition-colors ${on ? "bg-white/12 text-ink" : "text-muted"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
        {sheetOpen && (
          <IconButton label="Close panel" onClick={() => patch({ sheetOpen: false })}>
            <ChevronDown size={18} />
          </IconButton>
        )}
      </div>
      <div className={`grid transition-[grid-template-rows] duration-400 ease-out-soft ${sheetOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!sheetOpen}>
        <div className="min-h-0 overflow-hidden">
          <div key={sheetTab} className="scroll-slim enter-fade h-[38svh] overflow-y-auto overscroll-contain px-3 pb-4">
            <div className="mx-auto max-w-[560px]">
              {sheetTab === "build" && <CustomizationPanel row />}
              {sheetTab === "theme" && <ThemeSelector layout="grid" />}
              {sheetTab === "lighting" && <LightingPanel />}
              {sheetTab === "inspect" && <ObjectInspector />}
              {sheetTab === "summary" && <SetupSummary />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StudioLayout() {
  const desktop = useDesktop();
  if (desktop) {
    return (
      <>
        <DesktopPanels />
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2.5">
          <SystemStatus />
          <CameraControls />
        </div>
      </>
    );
  }
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2">
      <SystemStatus />
      <div className="pointer-events-auto max-w-full px-2"><CameraControls /></div>
      <BottomSheet />
    </div>
  );
}
