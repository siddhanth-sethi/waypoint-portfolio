// writing — the Archive (brief §10.05). Empty until Siddhanth supplies the list (`[ARTICLE_LIST]`, blocking);
// while empty, the section, its nav item, /writing/[slug] pages and RSS items are all hidden.
import type { z } from "zod";
import type { article } from "./schema";

export const writing: z.input<typeof article>[] = [];
