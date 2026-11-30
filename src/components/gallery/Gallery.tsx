"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { GALLERY } from "@/data/gallery";
import { applyConfig, enterMode } from "@/store/actions";
import { useUi } from "@/store/uiStore";
import { Dialog } from "../ui/Dialog";

/** Fetches the gallery images once the room is up and the browser is idle. */
export function GalleryPreload() {
  const ready = useUi((state) => state.sceneReady);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setIdle(true), 4000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (!idle) return null;
  return (
    <div hidden>
      {GALLERY.map((entry) => (
        <Image key={entry.id} src={entry.image} alt="" loading="eager" fetchPriority="low" />
      ))}
    </div>
  );
}

export function Gallery() {
  return (
    <Dialog wide title="Gallery" intro="Five finished rooms, rendered here. Open one and it becomes your setup.">
      <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-6">
        {GALLERY.map((entry, i) => (
          <li key={entry.id} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
            <button
              type="button"
              className="group block w-full text-left"
              onClick={() => {
                applyConfig(entry.config);
                enterMode("showcase");
              }}
            >
              <span className="block overflow-hidden rounded-[16px] border border-line">
                <Image
                  src={entry.image}
                  alt={`${entry.name}: ${entry.note}`}
                  placeholder="blur"
                  className="aspect-[8/5] w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.035]"
                />
              </span>
              <span className="block pt-3 text-[16px] font-medium tracking-[-0.01em]">{entry.name}</span>
              <span className="block text-[13px] text-muted">{entry.note}</span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
