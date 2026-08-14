import type { CaseStudy } from "./types";
import CaseStudyHero from "./CaseStudyHero";
import { About, Challenges, Features, Solution } from "./CaseStudyBody";
import ChallengesAndSolutions from "./ChallengesAndSolutions";
import { Closing, Gallery, Results, Stack } from "./CaseStudyProof";
import EcosystemExperience from "./ecosystem/EcosystemExperience";

/* ————————————————————————————————————————————————————————————————
   One renderer for every case study. Section order is the approved
   case study format — hero, client, challenges, solution, features,
   stack, results, gallery, closing.

   A study may fold challenges and solution into one facing ledger
   (`challengeSolutionLayout: "merged"`), so the § numbers on the
   section rails are counted here rather than hardcoded: a merged page
   runs 01–06 without skipping a number.

   One study takes a different document entirely. Dee Gee Graphics is
   our own parent company rather than a client, and its brief describes
   a two-unit business structure — so it carries an `ecosystem` block
   and renders through `EcosystemExperience`, which lays the same
   fields out around that split. Nothing else on the site does this;
   adding a study still means writing data, not markup.
   ———————————————————————————————————————————————————————————————— */

export default function CaseStudyExperience({
  study,
  next,
}: {
  study: CaseStudy;
  next?: CaseStudy;
}) {
  if (study.ecosystem) {
    return (
      <EcosystemExperience study={study} eco={study.ecosystem} next={next} />
    );
  }

  const merged =
    study.challengeSolutionLayout === "merged" &&
    Boolean(study.challenges.pairs?.length);

  let count = 0;
  const num = () => String(++count).padStart(2, "0");

  const n = {
    about: num(),
    challenges: num(),
    solution: merged ? "" : num(),
    features: num(),
    stack: num(),
    results: num(),
    gallery: num(),
  };

  return (
    <>
      <CaseStudyHero study={study} />
      <About study={study} num={n.about} />
      {merged ? (
        <ChallengesAndSolutions study={study} num={n.challenges} />
      ) : (
        <>
          <Challenges study={study} num={n.challenges} />
          <Solution study={study} num={n.solution} />
        </>
      )}
      <Features study={study} num={n.features} />
      <Stack study={study} num={n.stack} />
      <Results study={study} num={n.results} />
      <Gallery study={study} num={n.gallery} />
      <Closing study={study} next={next} />
    </>
  );
}
