# CREDITS.md

Every third-party asset used by the site, with its licence. Nothing ships without an entry here.

| Asset                  | Source                                                                                                             | Licence                   | Used for                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------- | ------------------------------------------ |
| Geist Sans, Geist Mono | Vercel; Google Fonts latin subsets, further subset and self-hosted (`app/fonts`, D-055)                            | SIL Open Font License 1.1 | Body and mono type                         |
| Unbounded              | NaN (Google Fonts); ExtraBold latin subset, further subset and self-hosted (`app/fonts`, `assets/og` for OG cards) | SIL Open Font License 1.1 | Display candidate                          |
| Syne                   | Bonjour Monde (Google Fonts), via `next/font/google`                                                               | SIL Open Font License 1.1 | Display candidate                          |
| Space Grotesk          | Florian Karsten (Google Fonts), via `next/font/google`                                                             | SIL Open Font License 1.1 | Display candidate                          |
| Lucide icons           | lucide.dev (`lucide-react`)                                                                                        | ISC                       | UI icons (map, settings, recruiter, theme) |
| GPU benchmark data     | pmndrs `detect-gpu` 5.0.70, copied to `/public/benchmarks`                                                         | MIT                       | Choosing the world's starting quality tier |

The two display candidates not chosen at Checkpoint 1 will be removed from this list along with their code.

All sigils, the WAYPOINT emblem, the rank emblem, the crystal and the atmosphere are original, drawn for this site.

The WebGL world uses no models, textures, HDRIs or sounds. The sky, clouds, island, grass, crystal, ruins, monoliths, stars and beacon are generated in code (`components/world`, `shaders/`). The Off-tier posters in `/public/posters` are rendered from that world by `npm run posters`.
