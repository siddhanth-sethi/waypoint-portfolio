// commissions — freelance services (brief §10.08). Services are the brief's list (`[SERVICES_CONFIRM]`);
// timelines, prices and slots are placeholders and stay hidden until confirmed.
import type { z } from "zod";
import type { service } from "./schema";

export const commissions = {
  status: "Open for commissions",
  slots: "[COMMISSION_SLOTS]",
  calUrl: "[CAL_COM_URL]",
  services: [
    {
      id: "web",
      title: "Websites & web apps",
      body: "Marketing sites, portfolios and dashboards, built to be fast and easy to maintain.",
      includes: ["Next.js · React", "Node.js back ends", "Responsive, accessible UI"],
      timeline: "[SERVICE_TIMELINE_WEB]",
      price: "[PRICE_WEBSITES]",
    },
    {
      id: "design",
      title: "UI/UX design",
      body: "From Figma wireframes to high-fidelity prototypes and small design systems.",
      includes: ["Wireframes", "Interactive prototypes", "Design systems"],
      timeline: "[SERVICE_TIMELINE_UIUX]",
      price: "[PRICE_UIUX]",
    },
    {
      id: "automation",
      title: "Automation",
      body: "Workflow automation, scripts, integrations and AI-assisted tools that remove repetitive work.",
      includes: ["Scripts & integrations", "Workflow automation", "AI-assisted tooling"],
      timeline: "[SERVICE_TIMELINE_AUTOMATION]",
      price: "[PRICE_AUTOMATION]",
    },
  ] satisfies z.input<typeof service>[],
  process: [
    { title: "Brief", body: "What you need, why, and by when." },
    { title: "Blueprint", body: "Scope, structure and a fixed plan before any build." },
    { title: "Build", body: "Short cycles with something to review each time." },
    { title: "Launch", body: "Ship, hand over, and make sure it keeps working." },
  ],
  projectTypes: ["Website or web app", "UI/UX design", "Automation", "Something else"],
  budgets: ["Under ₹25k", "₹25k – ₹75k", "₹75k – ₹2L", "₹2L+", "Not sure yet"],
  timelines: ["ASAP", "Within a month", "1–3 months", "Flexible"],
  testimonials: [] as { name: string; role: string; quote: string }[],
  success: "Commission received · Reply within 24h",
};
