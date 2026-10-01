// Backdrop — the layers between the world and the content (brief §5.2, §8.4). A left scrim behind the hero
// text, a veil behind every other section so text never depends on the world for contrast, and the biome
// posters shown when the world is off. Server-rendered CSS layers; posters load only when displayed.
import { BIOMES } from "@/lib/world/layout";

export function Backdrop() {
  return (
    <div aria-hidden="true" className="backdrop">
      <div className="posters">
        {BIOMES.map((b) => (
          <div key={b} className="poster" data-poster={b} />
        ))}
      </div>
      <div className="veil veil-hero" />
      <div className="veil veil-content" />
    </div>
  );
}
