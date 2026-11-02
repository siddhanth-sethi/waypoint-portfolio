// SectionLabel — inspired by KPR's ■ 001 indices: mono index and section name.
import { pad3, type SectionMeta } from "@/content/sections";
import { ScrambleText } from "./ScrambleText";

export function SectionLabel({ meta, className = "" }: { meta: SectionMeta; className?: string }) {
  return (
    <div className={`type-label text-text flex items-center gap-2 ${className}`}>
      <span aria-hidden="true" className="bg-text inline-block size-[5px]" />
      <ScrambleText text={`${pad3(meta.index)} · ${meta.label}`} />
    </div>
  );
}
