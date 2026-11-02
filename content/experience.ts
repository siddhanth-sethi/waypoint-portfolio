// experience — roles, positions of responsibility and certifications. There is no standalone experience
// section (D-061): these facts appear in the About stat table, Recruiter Mode and /resume only. Missing
// dates are placeholders (CONTENT_TODO §14).
import type { z } from "zod";
import type { role } from "./schema";

export const roles: z.input<typeof role>[] = [
  {
    title: "Product Management Intern",
    short: "PM Intern",
    org: "Darwix AI",
    when: "[DARWIX_DATES]",
    bullets: ["Conversational AI for the BFSI sector.", "[DARWIX_IMPACT_1]", "[DARWIX_IMPACT_2]"],
  },
  {
    title: "UI/UX Trainee (Internship)",
    short: "UI/UX Trainee",
    org: "Techugo",
    when: "[TECHUGO_DATES]",
    bullets: [
      "Created user-friendly wireframes and interactive Figma prototypes with senior designers, keeping the design system consistent.",
      "Helped improve UI layouts and the overall user experience.",
    ],
  },
];

export const positions = [
  { title: "Vice-President", org: "CODE, IIIT Agartala", when: "[CODE_VP_TENURE]" },
  {
    title: "Design Team Lead",
    org: "Developers & Coders Club (DCC), NIT Agartala",
    when: "[DCC_TENURE]",
  },
  {
    title: "Core Team Member",
    org: "Entrepreneurship Cell (E-Cell), NIT Agartala",
    when: "[ECELL_TENURE]",
  },
];

export const certifications = [
  {
    name: "Data Analytics Essentials",
    issuer: "Cisco",
    href: "https://drive.google.com/file/d/1FmSO6kKFkt1RUt018fulLtYQsHKR6Ofv/view",
  },
  {
    name: "Software Engineering Virtual Experience",
    issuer: "JPMorgan Chase & Co.",
    href: "https://drive.google.com/file/d/1N7FjSyJYpGzh30IKRogeFL202-ck7kGV/view",
  },
  {
    name: "Azure Cloud Career Boost Challenge",
    issuer: "Microsoft",
    href: "https://drive.google.com/file/d/11IwQh9sSWQrdHO2se2QvOhpCZApR5v5k/view",
  },
] as const;
