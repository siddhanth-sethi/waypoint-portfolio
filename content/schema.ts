// schema — zod schemas for everything in /content. lib/content.ts parses at import, so bad content fails the build.
import { z } from "zod";

/** A value that may still be a `[PLACEHOLDER]` token (DECISIONS D-001). */
export const maybe = z.string().min(1);
const url = z
  .string()
  .regex(
    /^(https?:\/\/|mailto:|\/|#|\[[A-Z0-9_]+\]$)/,
    "must be a URL, path, anchor or placeholder",
  );

export const link = z.object({ label: z.string(), href: url });

export const discipline = z.object({
  id: z.enum(["direction", "structure", "form", "record", "transmission"]),
  name: z.string(),
  discipline: z.string(),
  line: z.string(),
  proof: z.array(z.object({ text: z.string(), href: url.optional() })).min(1),
});

const titled = z.object({ title: z.string(), body: z.string() });

/** A static architecture schematic: boxes on an 810-wide canvas, wires between them. */
export const diagram = z.object({
  title: z.string(),
  description: z.string(),
  height: z.number().int().positive(),
  boxes: z.array(
    z.object({
      id: z.string(),
      x: z.number(),
      y: z.number(),
      w: z.number(),
      label: z.string(),
      sub: z.string().optional(),
      tone: z.enum(["fail"]).optional(),
    }),
  ),
  wires: z.array(
    z.object({
      from: z.string(),
      to: z.string(),
      tone: z.enum(["ok", "fail", "batch"]).optional(),
      dashed: z.boolean().optional(),
      label: z.string().optional(),
    }),
  ),
  legend: z.array(z.object({ tone: z.enum(["ok", "fail", "batch"]), text: z.string() })),
});

export const project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  title: z.string(),
  status: z.enum(["shipped", "in-progress"]),
  year: maybe,
  stack: z.array(z.string()).min(1),
  summary: z.string(),
  /** One line: the problem, for the Work card. */
  problem: z.string(),
  highlights: z.array(z.string()).length(3),
  /** Headline numbers; each may be a placeholder until real measurements exist. */
  metrics: z.array(z.object({ value: maybe, label: z.string() })),
  links: z.object({ repo: maybe, live: maybe }),
  caseStudy: z.object({
    problem: z.array(z.string()).min(1),
    constraints: z.array(z.string()).min(1),
    diagram,
    architecture: z.array(z.object({ name: z.string(), role: z.string() })).min(1),
    decisions: z.array(titled.extend({ tradeoff: z.string() })).min(1),
    failureModes: z.array(titled).min(1),
    differently: z.array(titled).min(1),
    /** Verified facts; `value` may be a placeholder for a number not yet measured. */
    results: z.array(z.object({ value: maybe, label: z.string(), source: z.string() })).min(1),
  }),
});

export const role = z.object({
  title: z.string(),
  short: z.string(),
  org: z.string(),
  when: maybe,
  bullets: z.array(z.string()).max(3),
});

export const article = z.object({
  slug: z.string(),
  type: z.enum(["blog", "research", "tutorial"]),
  title: z.string(),
  venue: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  minutes: z.number().int().positive(),
  tags: z.array(z.string()),
  href: url,
  abstract: z.string(),
});
