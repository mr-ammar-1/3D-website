"use client";

import Image from "next/image";
import { GALLERY } from "@/data/gallery";
import { applyConfig, enterMode } from "@/store/actions";
import { Dialog } from "../ui/Dialog";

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
                  width={960}
                  height={600}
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
