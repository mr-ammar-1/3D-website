"use client";

import { ArrowLeft, Boxes, Combine, MousePointerClick, PackageOpen } from "lucide-react";
import { COMPONENT_INFO, PC_PART_INFO, PC_PARTS } from "@/data/components";
import { closePc, exitFocus, openPc, selectPart, setExploded } from "@/store/actions";
import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";
import type { AccessoryId, ComponentId } from "@/types/setup";
import { SwitchRow } from "../ui/controls";
import { OptionGroup } from "./OptionGroup";

function ExitButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="-ml-1.5 flex min-h-9 items-center gap-1.5 self-start rounded-lg px-1.5 text-[13px] text-muted transition-colors hover:text-ink">
      <ArrowLeft size={15} />
      {children}
    </button>
  );
}

function PcExplorer() {
  const exploded = useUi((state) => state.exploded);
  const part = useUi((state) => state.pcPart);
  const info = part ? PC_PART_INFO[part] : null;

  return (
    <div className="grid gap-4">
      {info ? (
        <ExitButton onClick={() => selectPart(null)}>All parts</ExitButton>
      ) : (
        <ExitButton onClick={closePc}>Close the case</ExitButton>
      )}

      {info ? (
        <div key={info.id} className="enter-fade grid gap-3">
          <div>
            <h2 className="text-[22px] font-semibold tracking-[-0.025em]">{info.name}</h2>
            <p className="text-[14px] text-violet">{info.short}</p>
          </div>
          <p className="text-[14px] leading-relaxed text-ink/80">{info.detail}</p>
          <dl className="divide-y divide-white/7">
            {info.specs.map(([name, value]) => (
              <div key={name} className="flex justify-between py-2 text-[13px]">
                <dt className="text-muted">{name}</dt>
                <dd className="tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.025em]">Inside the PC</h2>
          <p className="pt-1 text-[14px] leading-relaxed text-ink/80">Pick a part to see what it does.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-1">
        {PC_PARTS.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={part === id}
            onClick={() => selectPart(part === id ? null : id)}
            className={`min-h-10 rounded-[11px] px-3 text-left text-[13px] transition-colors ${part === id ? "bg-white/14" : "bg-white/5 hover:bg-white/10"}`}
          >
            {name}
          </button>
        ))}
      </div>

      <button type="button" className="btn-primary w-full" onClick={() => setExploded(!exploded)}>
        {exploded ? <Combine size={17} /> : <Boxes size={17} />}
        {exploded ? "Assemble PC" : "Exploded view"}
      </button>
    </div>
  );
}

function AccessoryControl({ id }: { id: AccessoryId }) {
  const on = useSetup((state) => state.config.accessories[id]);
  const toggle = useSetup((state) => state.toggleAccessory);
  return <SwitchRow label={on ? "In the room" : "Removed"} on={on} onToggle={() => toggle(id)} />;
}

function ComponentCard({ id }: { id: ComponentId }) {
  const info = COMPONENT_INFO[id];
  return (
    <div key={id} className="enter-fade grid gap-4">
      <ExitButton onClick={exitFocus}>Exit focus</ExitButton>
      <div>
        <h2 className="text-[22px] font-semibold tracking-[-0.025em]">{info.name}</h2>
        <p className="text-[14px] text-violet">{info.line}</p>
        <p className="pt-2.5 text-[14px] leading-relaxed text-ink/80">{info.detail}</p>
      </div>
      {id === "pcCase" && (
        <button type="button" className="btn-primary w-full" onClick={openPc}>
          <PackageOpen size={17} />
          Explore PC
        </button>
      )}
      {info.category === "accessories" ? <AccessoryControl id={id as AccessoryId} /> : <OptionGroup category={info.category} />}
    </div>
  );
}

export function ObjectInspector() {
  const selected = useUi((state) => state.selected);
  const pcOpen = useUi((state) => state.pcOpen);

  if (pcOpen) return <PcExplorer />;
  if (selected) return <ComponentCard id={selected} />;
  return (
    <div className="grid justify-items-start gap-3 py-2">
      <MousePointerClick size={22} strokeWidth={1.5} className="text-muted" />
      <p className="text-[14px] leading-relaxed text-ink/80">
        Select anything in the room to look closer, or go straight to the machine.
      </p>
      <button type="button" className="btn-ghost w-full" onClick={openPc}>
        <PackageOpen size={17} />
        Explore PC
      </button>
    </div>
  );
}
