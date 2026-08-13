import PmHero from "./PmHero";
import { Platforms, Process, ServiceGrid, TrustedBy, WhyPerformance } from "./PmBody";
import {
  Faq,
  Included,
  Industries,
  MidCta,
  Packages,
  Results,
  WhyUs,
} from "./PmProof";
import PmQuote from "./PmQuote";

/* ————————————————————————————————————————————————————————————————
   PERFORMANCE MARKETING — the full service page, assembled in the
   order of the supplied layout guide. Section order is the SEO
   contract; do not reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

export default function PmExperience() {
  return (
    <>
      <PmHero />
      <TrustedBy />
      <WhyPerformance />
      <ServiceGrid />
      <Platforms />
      <Process />
      <MidCta />
      <Included />
      <Industries />
      <WhyUs />
      <Results />
      <Packages />
      <Faq />
      <PmQuote />
    </>
  );
}
