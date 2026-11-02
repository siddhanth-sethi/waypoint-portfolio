// Home — every section in order (brief §10, trimmed in D-061). Server-rendered; the LeetCode numbers in
// About and Skills revalidate hourly (ISR).
import { jsonLd, personLd, websiteLd } from "@/lib/seo";
import { BootSequence } from "@/components/experience/BootSequence";
import { Frame } from "@/components/frame/Frame";
import { StaticVista } from "@/components/hero/StaticVista";
import { Backdrop } from "@/components/world/Backdrop";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";
import { Writing } from "@/components/sections/Writing";
import { section } from "@/lib/content";
import { getLeetcode } from "@/lib/stats";

export const revalidate = 3600;

export default async function Home() {
  const leetcode = (await getLeetcode()).data;
  const about = section("about");
  const work = section("work");
  const writing = section("writing");
  const skills = section("skills");
  const contact = section("contact");

  return (
    <Frame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personLd()) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(websiteLd()) }}
      />
      <Backdrop />
      <StaticVista scrim={false} />
      <Hero />
      {about && <About meta={about} leetcode={leetcode} />}
      {work && <Work meta={work} />}
      {writing && <Writing meta={writing} />}
      {skills && <Skills meta={skills} leetcode={leetcode} />}
      {contact && <Contact meta={contact} />}
      <BootSequence />
    </Frame>
  );
}
