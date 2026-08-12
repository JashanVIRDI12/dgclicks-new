import WebDevHero from "./WebDevHero";
import {
  FeaturesIncluded,
  Industries,
  Process,
  ServiceGrid,
  TrustedBy,
  WhyProfessional,
  WhyUs,
} from "./WebDevBody";
import {
  Faq,
  MidCta,
  Packages,
  Portfolio,
  Technologies,
  Testimonials,
} from "./WebDevProof";
import WebDevQuote from "./WebDevQuote";

/* ————————————————————————————————————————————————————————————————
   WEBSITE DESIGN & DEVELOPMENT — the full service page, assembled in
   the order of the SEO layout guide. Section order is the SEO
   contract; do not reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

export default function WebDevExperience() {
  return (
    <>
      <WebDevHero />
      <TrustedBy />
      <WhyProfessional />
      <ServiceGrid />
      <Industries />
      <Process />
      <WhyUs />
      <FeaturesIncluded />
      <Portfolio />
      <Testimonials />
      <Technologies />
      <MidCta />
      <Packages />
      <Faq />
      <WebDevQuote />
    </>
  );
}
