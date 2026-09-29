// 404 — "You've wandered off the map." (brief §10.12)
import { Frame } from "@/components/frame/Frame";
import { ChamferButton } from "@/components/hud/ChamferButton";

export default function NotFound() {
  return (
    <Frame nav={false} spy={[]} hint="Signal lost">
      <section className="@container relative flex min-h-[60dvh] flex-col justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-70"
          style={{
            background:
              "radial-gradient(60% 50% at 70% 50%, color-mix(in oklab, var(--text) 8%, transparent), transparent 70%), radial-gradient(40% 40% at 30% 70%, color-mix(in oklab, var(--accent-3) 10%, transparent), transparent 70%)",
          }}
        />
        <p className="type-label text-text-muted">{"// 404 · coordinates unknown"}</p>
        <h1 className="type-display-l mt-6 max-w-[16ch]">You&apos;ve wandered off the map.</h1>
        <div className="mt-10">
          <ChamferButton href="/" label="Fast travel home" arrow="up-right" />
        </div>
      </section>
    </Frame>
  );
}
