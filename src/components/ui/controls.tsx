"use client";

import { Check } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4.5h6a7.5 7.5 0 0 1 0 15H5zM5 12h13.2" />
    </svg>
  );
}

export function IconButton({ label, active, onClick, children, className = "", disabled }: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} data-active={active} aria-pressed={active} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function OptionRow({ label, note, swatch, on, onSelect, name }: {
  label: string;
  note: string;
  swatch: [string, string];
  on: boolean;
  onSelect: () => void;
  name: string;
}) {
  return (
    <button type="button" role="radio" aria-checked={on} aria-label={`${name}: ${label}`} data-on={on} className="option" onClick={onSelect}>
      <span className="size-9 rounded-[10px] border border-white/12" style={{ background: `linear-gradient(135deg, ${swatch[0]}, ${swatch[1]})` }} />
      <span className="min-w-0">
        <span className="block truncate text-[14px] font-medium tracking-[-0.01em]">{label}</span>
        <span className="block truncate text-[12px] text-muted">{note}</span>
      </span>
      <span className="tick">
        <Check size={13} strokeWidth={3} />
      </span>
    </button>
  );
}

export function SwitchRow({ label, note, on, onToggle }: { label: string; note?: string; on: boolean; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="flex min-h-12 w-full items-center justify-between gap-4 rounded-xl px-3 py-1.5 text-left transition-colors hover:bg-white/5" onClick={onToggle}>
      <span className="min-w-0">
        <span className="block text-[14px] font-medium tracking-[-0.01em]">{label}</span>
        {note && <span className="block text-[12px] text-muted">{note}</span>}
      </span>
      <span className="switch flex-none" />
    </button>
  );
}

export function Slider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="grid grid-cols-[84px_1fr_30px] items-center gap-3 px-1">
      <span className="text-[13px] text-ink/90">{label}</span>
      <input
        type="range"
        className="range"
        min={0}
        max={100}
        value={value}
        style={{ "--fill": `${value}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
      />
      <span className="text-right text-[12px] tabular-nums text-muted">{value}</span>
    </label>
  );
}

export function Heading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-1 pb-2">
      <h3 className="text-[13px] font-medium text-muted">{children}</h3>
      {aside}
    </div>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-[12px] bg-white/5 p-[3px]">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          onClick={() => onChange(option.id)}
          className={`min-h-8 flex-1 rounded-[9px] px-3 text-[13px] font-medium transition-colors ${value === option.id ? "bg-white/14 text-ink" : "text-muted hover:text-ink"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
