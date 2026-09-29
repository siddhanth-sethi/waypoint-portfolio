// commission — the contact form's contract, shared by the server action and its tests.
import { z } from "zod";
import { commissions } from "@/content/commissions";

export const commissionInput = z.object({
  name: z.string().trim().min(2, "Your name, please.").max(100),
  email: z.string().trim().email("That email doesn't look right."),
  type: z.enum(commissions.projectTypes as [string, ...string[]]),
  budget: z.enum(commissions.budgets as [string, ...string[]]),
  timeline: z.enum(commissions.timelines as [string, ...string[]]),
  message: z.string().trim().min(20, "A couple of sentences about the project helps.").max(4000),
  /** Honeypot: humans never see or fill this. */
  company: z.string().max(0).optional().or(z.literal("")),
});

export type CommissionState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; message: string; fields?: Partial<Record<string, string>> };

export function renderEmail(d: z.infer<typeof commissionInput>) {
  return [
    `New commission via siddhanthsethi.com`,
    ``,
    `Name: ${d.name}`,
    `Email: ${d.email}`,
    `Type: ${d.type}`,
    `Budget: ${d.budget}`,
    `Timeline: ${d.timeline}`,
    ``,
    d.message,
  ].join("\n");
}

/** Sliding-window limiter, per key. In-memory: resets per server instance (see DECISIONS D-027). */
export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()) => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    hits.set(key, [...recent, now]);
    return true;
  };
}
