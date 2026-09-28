import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lab — WAYPOINT design system",
  robots: { index: false, follow: false },
};

export default function LabLayout({ children }: LayoutProps<"/lab">) {
  return children;
}
