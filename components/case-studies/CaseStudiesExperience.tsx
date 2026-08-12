import CaseStudiesHero from "./CaseStudiesHero";
import { IndexCta, StudyIndex } from "./CaseStudiesIndex";

/* ————————————————————————————————————————————————————————————————
   /case-studies — the index that fronts the individual studies.
   ———————————————————————————————————————————————————————————————— */

export default function CaseStudiesExperience() {
  return (
    <>
      <CaseStudiesHero />
      <StudyIndex />
      <IndexCta />
    </>
  );
}
