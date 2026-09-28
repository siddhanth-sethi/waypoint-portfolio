// Lab / hero — static hero mock for Checkpoint 1 (no WebGL yet; see StaticVista).
import type { Metadata } from "next";
import { Frame } from "@/components/frame/Frame";
import { ui } from "@/content/ui";
import { HeroMock } from "@/components/hero/HeroMock";
import { StaticVista } from "@/components/hero/StaticVista";
import { LabFontSync } from "@/components/lab/LabFontSync";

export const metadata: Metadata = { title: "Lab — hero mock" };

export default function HeroLabPage() {
  return (
    <Frame active="origin" hint={ui.hints.scan}>
      <LabFontSync />
      <StaticVista />
      <HeroMock />
    </Frame>
  );
}
