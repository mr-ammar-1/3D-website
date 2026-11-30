"use client";

import { THEME_LIST } from "@/data/themes";
import { useSetup } from "@/store/setupStore";

export function ThemeSelector({ layout = "bar" }: { layout?: "bar" | "grid" }) {
  const theme = useSetup((state) => state.config.theme);
  const setTheme = useSetup((state) => state.setTheme);

  if (layout === "grid") {
    return (
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-2">
        {THEME_LIST.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={theme === item.id}
            data-on={theme === item.id}
            className="option !grid-cols-[auto_1fr]"
            onClick={() => setTheme(item.id)}
          >
            <Chip a={item.colors.accent} b={item.colors.secondary} wall={item.colors.wall} large />
            <span className="min-w-0">
              <span className="block text-[14px] font-medium">{item.label}</span>
              <span className="block text-[12px] leading-tight text-muted">{item.note}</span>
            </span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div role="radiogroup" aria-label="Theme" className="flex items-center gap-0.5">
      {THEME_LIST.map((item) => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={theme === item.id}
          title={item.note}
          onClick={() => setTheme(item.id)}
          className={`flex h-9 items-center gap-2 rounded-[11px] px-2.5 text-[13px] font-medium transition-colors ${theme === item.id ? "bg-white/12 text-ink" : "text-muted hover:bg-white/6 hover:text-ink"}`}
        >
          <Chip a={item.colors.accent} b={item.colors.secondary} wall={item.colors.wall} />
          <span className="hidden xl:inline">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

function Chip({ a, b, wall, large = false }: { a: string; b: string; wall: string; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`${large ? "size-9 rounded-[10px]" : "size-[18px] rounded-full"} flex-none border border-white/20`}
      style={{ background: `linear-gradient(135deg, ${a} 0 38%, ${wall} 38% 62%, ${b} 62%)` }}
    />
  );
}
