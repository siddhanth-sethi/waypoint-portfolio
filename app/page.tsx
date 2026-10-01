// Home — every waypoint in order (brief §10). Server-rendered; live stats revalidate hourly (ISR).
import { BootSequence } from "@/components/experience/BootSequence";
import { Frame } from "@/components/frame/Frame";
import { StaticVista } from "@/components/hero/StaticVista";
import { Backdrop } from "@/components/world/Backdrop";
import { About } from "@/components/sections/About";
import { Archive } from "@/components/sections/Archive";
import { Commissions } from "@/components/sections/Commissions";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { Loadout } from "@/components/sections/Loadout";
import { Missions } from "@/components/sections/Missions";
import { OffDuty } from "@/components/sections/OffDuty";
import { Ranked } from "@/components/sections/Ranked";
import { Training } from "@/components/sections/Training";
import { waypoint } from "@/lib/content";
import { getGithub, getLeetcode } from "@/lib/stats";

export const revalidate = 3600;

export default async function Home() {
  const [leetcode, github] = await Promise.all([getLeetcode(), getGithub()]);
  const w = (id: Parameters<typeof waypoint>[0]) => waypoint(id);
  const about = w("about");
  const missions = w("missions");
  const ranked = w("ranked");
  const archive = w("archive");
  const training = w("training");
  const journey = w("journey");
  const commissions = w("commissions");
  const loadout = w("loadout");
  const offDuty = w("off-duty");
  const contact = w("contact");

  return (
    <Frame>
      <Backdrop />
      <StaticVista scrim={false} />
      <Hero />
      {about && <About waypoint={about} leetcode={leetcode.data} />}
      {missions && <Missions waypoint={missions} />}
      {ranked && <Ranked waypoint={ranked} leetcode={leetcode} github={github} />}
      {archive && <Archive waypoint={archive} />}
      {training && <Training waypoint={training} />}
      {journey && <Journey waypoint={journey} />}
      {commissions && <Commissions waypoint={commissions} />}
      {loadout && <Loadout waypoint={loadout} leetcode={leetcode.data} />}
      {offDuty && <OffDuty waypoint={offDuty} />}
      {contact && <Contact waypoint={contact} />}
      <BootSequence />
    </Frame>
  );
}
