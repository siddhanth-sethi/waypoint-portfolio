// SectionLabel — inspired by KPR's ■ 001 indices: mono index, name and fictional world coordinates.
import { pad3, type Waypoint } from "@/content/waypoints";
import { ScrambleText } from "./ScrambleText";

export function SectionLabel({
  waypoint,
  className = "",
}: {
  waypoint: Waypoint;
  className?: string;
}) {
  return (
    <div
      className={`type-label text-text-muted flex flex-wrap items-center gap-x-6 gap-y-1 ${className}`}
    >
      <span className="text-text flex items-center gap-2">
        <span aria-hidden="true" className="bg-text inline-block size-[5px]" />
        <ScrambleText text={`${pad3(waypoint.index)} · ${waypoint.label}`} />
      </span>
      <span>{waypoint.coords}</span>
    </div>
  );
}
