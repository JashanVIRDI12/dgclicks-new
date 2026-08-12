import SeoHero from "./SeoHero";
import { AiSearch, Process, ServiceGrid, TrustedBy, WhySeo } from "./SeoBody";
import {
  Faq,
  Industries,
  MidCta,
  RelatedServices,
  Results,
  Tools,
  WhyUs,
} from "./SeoProof";
import SeoQuote from "./SeoQuote";

/* ————————————————————————————————————————————————————————————————
   SEO SERVICES — the full service page, assembled in the order of the
   SEO layout guide. Section order is the SEO contract; do not
   reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

export default function SeoExperience() {
  return (
    <>
      <SeoHero />
      <TrustedBy />
      <WhySeo />
      <ServiceGrid />
      <AiSearch />
      <Process />
      <MidCta />
      <WhyUs />
      <Industries />
      <Tools />
      <Results />
      <Faq />
      <RelatedServices />
      <SeoQuote />
    </>
  );
}
