import CdHero from "./CdHero";
import { Process, ServiceGrid, TrustedBy, WhyDesign } from "./CdBody";
import {
  Faq,
  Industries,
  MidCta,
  Packages,
  Portfolio,
  Tools,
  WhyUs,
} from "./CdProof";
import CdQuote from "./CdQuote";

/* ————————————————————————————————————————————————————————————————
   CREATIVE DESIGN SERVICES — the full service page, assembled in the
   order of the supplied layout guide. Section order is the SEO
   contract; do not reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

export default function CdExperience() {
  return (
    <>
      <CdHero />
      <TrustedBy />
      <WhyDesign />
      <ServiceGrid />
      <Process />
      <MidCta />
      <Tools />
      <Industries />
      <WhyUs />
      <Portfolio />
      <Packages />
      <Faq />
      <CdQuote />
    </>
  );
}
