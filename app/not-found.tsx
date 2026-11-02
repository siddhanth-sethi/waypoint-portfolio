// 404 — "You've wandered off the map." (brief §10.12): a small lost-in-fog scene, made from the world's own
// vista poster with drifting fog layers (CSS only; still with reduced motion), and one way home.
import { Frame } from "@/components/frame/Frame";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ui } from "@/content/ui";

export default function NotFound() {
  const t = ui.notFound;
  return (
    <Frame nav={false} spy={[]} hint={t.hint}>
      <section className="@container grid min-h-[60dvh] items-center gap-12 lg:grid-cols-[1fr_minmax(0,34rem)]">
        <div>
          <p className="type-label text-text-muted">{t.kicker}</p>
          <h1 className="type-display-l mt-6 max-w-[16ch]">{t.title}</h1>
          <div className="mt-10">
            <ChamferButton href="/" label={t.action} arrow="up-right" />
          </div>
        </div>
        <div aria-hidden="true" className="lost-scene chamfer [--cut:16px]">
          <span className="chamfer-bg lost-poster" />
          <span className="lost-fog lost-fog-a" />
          <span className="lost-fog lost-fog-b" />
        </div>
      </section>
    </Frame>
  );
}
