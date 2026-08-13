import AiHero from "./AiHero";
import { Process, ServiceGrid, Technologies, TrustedBy, WhyAi } from "./AiBody";
import {
  Faq,
  Included,
  Industries,
  MidCta,
  Stories,
  Tools,
  WhyUs,
} from "./AiProof";
import AiQuote from "./AiQuote";

/* ————————————————————————————————————————————————————————————————
   AI SOLUTIONS — the full service page, assembled in the order of the
   supplied layout guide. Section order is the SEO contract; do not
   reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

export default function AiExperience() {
  return (
    <>
      <AiHero />
      <TrustedBy />
      <WhyAi />
      <ServiceGrid />
      <Technologies />
      <Process />
      <MidCta />
      <Included />
      <Tools />
      <Industries />
      <WhyUs />
      <Stories />
      <Faq />
      <AiQuote />
    </>
  );
}
