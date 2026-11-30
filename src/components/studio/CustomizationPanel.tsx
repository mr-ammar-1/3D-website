"use client";

import { Armchair, Headphones, Keyboard, Monitor, PcCase, RectangleHorizontal, type LucideIcon } from "lucide-react";
import { CATEGORIES } from "@/data/options";
import { useUi } from "@/store/uiStore";
import type { Category } from "@/types/setup";
import { OptionGroup } from "./OptionGroup";

const ICONS: Record<Category, LucideIcon> = {
  desk: RectangleHorizontal,
  pcCase: PcCase,
  monitor: Monitor,
  keyboard: Keyboard,
  chair: Armchair,
  accessories: Headphones,
};

export function CategoryTabs({ row = false }: { row?: boolean }) {
  const category = useUi((state) => state.category);
  const patch = useUi((state) => state.patch);
  return (
    <div role="tablist" aria-label="Setup categories" className={row ? "scroll-slim flex gap-1 overflow-x-auto pb-2" : "grid grid-cols-3 gap-1"}>
      {CATEGORIES.map(({ id, label }) => {
        const Icon = ICONS[id];
        const on = category === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => patch({ category: id })}
            className={`flex flex-none flex-col items-center justify-center gap-1.5 rounded-[13px] transition-colors ${row ? "h-16 min-w-[74px]" : "h-[66px]"} ${on ? "bg-white/11 text-ink" : "text-muted hover:bg-white/5 hover:text-ink"}`}
          >
            <Icon size={19} strokeWidth={1.6} />
            <span className="text-[12px] font-medium">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function CustomizationPanel({ row = false }: { row?: boolean }) {
  const category = useUi((state) => state.category);
  return (
    <div className="grid gap-3">
      <CategoryTabs row={row} />
      <div key={category} role="tabpanel" aria-label="Options" className="enter-fade">
        <OptionGroup category={category} />
      </div>
    </div>
  );
}
