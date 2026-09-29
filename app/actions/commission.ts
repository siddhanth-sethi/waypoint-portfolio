"use server";
// commission — server action for the Commissions form: validate, honeypot, rate-limit, deliver via Resend.
import { headers } from "next/headers";
import {
  commissionInput,
  createLimiter,
  renderEmail,
  type CommissionState,
} from "@/lib/commission";
import { profile } from "@/content/profile";

const allow = createLimiter(3, 10 * 60 * 1000);

export async function submitCommission(
  _: CommissionState,
  form: FormData,
): Promise<CommissionState> {
  const parsed = commissionInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    // A filled honeypot looks like success to the bot, and nothing is sent.
    if (fields.company) return { status: "ok" };
    return { status: "error", message: "Check the highlighted fields.", fields };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!allow(ip)) {
    return {
      status: "error",
      message: "That's a few in a row. Try again in ten minutes, or email directly.",
    };
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return {
      status: "error",
      message: `The form isn't connected yet. Email ${profile.email} directly.`,
    };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? "Waypoint <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL ?? profile.email,
      reply_to: parsed.data.email,
      subject: `Commission · ${parsed.data.type} · ${parsed.data.name}`,
      text: renderEmail(parsed.data),
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);

  if (!res?.ok) {
    return { status: "error", message: `Sending failed. Email ${profile.email} directly.` };
  }
  return { status: "ok" };
}
