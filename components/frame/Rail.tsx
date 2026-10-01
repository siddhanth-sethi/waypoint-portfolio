// Rail — inspired by KPR's left rail: emblem at the vertical centre, section index, tick-mark scroll progress.
import { Emblem } from "./Emblem";
import { SectionIndex } from "./SectionIndex";

const TICKS = 24;

export function Rail({ spy }: { spy: readonly string[] }) {
  return (
    <aside
      aria-hidden="true"
      data-scan="rail"
      className="border-line absolute top-(--topbar-h) bottom-0 left-0 hidden w-(--rail-w) flex-col items-center justify-between border-r py-6 lg:flex"
    >
      <SectionIndex spy={spy} className="type-label text-text-muted [writing-mode:vertical-rl]" />
      <Emblem className="text-text size-9" data-emblem="" />
      <div className="relative flex h-40 flex-col justify-between">
        {Array.from({ length: TICKS }, (_, i) => (
          <span key={i} className={`bg-line-strong block h-px ${i % 6 === 0 ? "w-3" : "w-1.5"}`} />
        ))}
        <span className="rail-progress bg-accent absolute top-0 -right-2 h-full w-px" />
      </div>
    </aside>
  );
}
