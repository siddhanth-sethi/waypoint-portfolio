// Commissions — freelance (brief §10.08): status board, chamfered service cards, the BRIEF → LAUNCH
// process track, and the commission form. Prices, timelines, slots, Cal.com and testimonials render
// only when real.
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ChamferCard } from "@/components/hud/ChamferCard";
import { commissions } from "@/content/commissions";
import type { Waypoint } from "@/content/waypoints";
import { services } from "@/lib/content";
import { real } from "@/lib/placeholder";
import { CommissionFormLazy as CommissionForm } from "./CommissionFormLazy";
import { Section } from "./Section";

export function Commissions({ waypoint }: { waypoint: Waypoint }) {
  const slots = real(commissions.slots);
  const cal = real(commissions.calUrl);
  return (
    <Section
      waypoint={waypoint}
      aside={
        <p className="type-label text-text flex items-center gap-3">
          <span className="live-dot" aria-hidden="true" />
          {commissions.status}
          {slots && <span className="text-text-muted">· Slots: {slots}</span>}
        </p>
      }
    >
      <ul className="grid gap-4 md:grid-cols-3" data-stagger="">
        {services.map((s, i) => (
          <li key={s.id}>
            <ChamferCard className="flex h-full flex-col p-6" cut={16} interactive>
              <p className="type-label text-text-muted">{String(i + 1).padStart(3, "0")}</p>
              <h3 className="type-h3 mt-8">{s.title}</h3>
              <p className="text-text-muted mt-3 text-[15px] leading-snug">{s.body}</p>
              <ul className="type-label mt-6 space-y-1.5">
                {s.includes.map((x) => (
                  <li key={x}>+ {x}</li>
                ))}
              </ul>
              {(s.timeline || s.price) && (
                <p className="type-label text-text-muted mt-6">
                  {[s.timeline, s.price && `From ${s.price}`].filter(Boolean).join(" · ")}
                </p>
              )}
              <div className="mt-auto pt-8">
                <ChamferButton
                  href="#commission-form"
                  label="Accept commission"
                  size="sm"
                  variant="secondary"
                  arrow="down"
                />
              </div>
            </ChamferCard>
          </li>
        ))}
      </ul>

      <div className="relative mt-16">
        <span
          aria-hidden="true"
          data-process-dot=""
          className="bg-accent absolute -top-[3.5px] left-0 hidden size-2 rounded-full shadow-[0_0_12px_var(--accent)] md:block"
        />
        <ol
          className="border-line-strong relative grid gap-6 border-t pt-8 md:grid-cols-4"
          aria-label="Process"
        >
          {commissions.process.map((p, i) => (
            <li key={p.title} className="relative">
              <span
                aria-hidden="true"
                className="bg-accent absolute -top-[36.5px] left-0 size-[9px] rotate-45"
              />
              <p className="type-label text-text">
                {String(i + 1).padStart(2, "0")} {p.title}
              </p>
              <p className="text-text-muted mt-2 text-[15px] leading-snug">{p.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <div id="commission-form" className="mt-16 scroll-mt-28 lg:mt-24" data-scan="commission-form">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h3 className="type-h2">Start a commission</h3>
          {cal && (
            <ChamferButton href={cal} label="Book a call" variant="secondary" arrow="up-right" />
          )}
        </div>
        <CommissionForm
          types={commissions.projectTypes}
          budgets={commissions.budgets}
          timelines={commissions.timelines}
          success={commissions.success}
        />
      </div>
    </Section>
  );
}
