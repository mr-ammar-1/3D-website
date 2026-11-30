"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect } from "react";
import { useUi } from "@/store/uiStore";
import { IconButton } from "./controls";

export function Toast() {
  const toast = useUi((state) => state.toast);
  const dismiss = useUi((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismiss, toast.tone === "error" ? 6000 : 3200);
    return () => window.clearTimeout(timer);
  }, [toast, dismiss]);

  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-[78px] z-50 flex justify-center px-3">
      {toast && (
        <div key={toast.id} className="glass enter-rise pointer-events-auto flex max-w-[460px] items-center gap-2.5 rounded-[14px] py-1 pr-1 pl-3.5 text-[14px] !bg-[#14161e]/92">
          {toast.tone === "error" ? <CircleAlert size={17} className="flex-none text-[#ff8f8f]" /> : <CircleCheck size={17} className="flex-none text-lime" />}
          <span>{toast.message}</span>
          <IconButton label="Dismiss" onClick={dismiss}><X size={15} /></IconButton>
        </div>
      )}
    </div>
  );
}
