"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useUi } from "@/store/uiStore";
import { IconButton } from "./controls";

/** Native modal dialog: focus trapping and Escape come from the platform. */
export function Dialog({ title, intro, children, wide = false }: { title: string; intro: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => useUi.getState().patch({ overlay: null });

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
      className={`enter-rise m-auto max-h-[88svh] w-[calc(100vw-24px)] overflow-hidden rounded-[24px] border border-line bg-[#0e0f15]/94 p-0 text-ink backdrop:bg-black/55 ${wide ? "max-w-[1080px]" : "max-w-[680px]"}`}
    >
      <div className="scroll-slim max-h-[88svh] overflow-y-auto p-5 md:p-8">
        <div className="flex items-start justify-between gap-6 pb-6">
          <div>
            <h2 className="text-[30px] font-semibold tracking-[-0.035em]">{title}</h2>
            <p className="max-w-[52ch] pt-1 text-[15px] text-muted">{intro}</p>
          </div>
          <IconButton label="Close" onClick={close} className="!size-11 flex-none"><X size={20} /></IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
