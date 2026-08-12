import SmmHero from "./SmmHero";
import { Platforms, ServiceGrid, TrustedBy, WhySocial } from "./SmmBody";
import { Faq, Included, Industries, MidCta, Results, Tools, WhyUs } from "./SmmProof";
import SmmQuote from "./SmmQuote";

/* ————————————————————————————————————————————————————————————————
   SOCIAL MEDIA MANAGEMENT — the full service page, assembled in the
   order of the supplied layout guide. Section order is the SEO
   contract; do not reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

export default function SmmExperience() {
  return (
    <>
      <SmmHero />
      <TrustedBy />
      <WhySocial />
      <ServiceGrid />
      <Platforms />
      <MidCta />
      <Included />
      <Industries />
      <Tools />
      <WhyUs />
      <Results />
      <Faq />
      <SmmQuote />
    </>
  );
}
