import FinalCta from "@/components/final-cta";
import Archive from "./Archive";
import ReelStage from "./ReelStage";
import Tally from "./Tally";
import WorkHero from "./WorkHero";
import { cards, counts, tally } from "./shown";
import s from "./work.module.css";

/* ————————————————————————————————————————————————————————————————
   /case-studies — "the results reel".

   The hero lays the work on a navy table; the reel runs every study
   full-bleed, cut along the brand diagonal; the archive files them on
   a paper sheet by what was built and for whom; the tally counts the
   approved figures on navy; and the page closes on the home page's
   last frame ("Let's talk."), then the footer.

   Every word on a study comes from its data file (studies/*.ts); how it
   is shown — covers, filing, featured figures — is presentation.ts, and
   each section is handed only what it shows (shown.ts).
   ———————————————————————————————————————————————————————————————— */

export default function CaseStudiesExperience() {
  const all = cards();
  return (
    <div className={s.root}>
      <WorkHero cards={all} />
      <ReelStage cards={all} />
      <Archive cards={all} counts={counts()} />
      <Tally entries={tally()} />
      <FinalCta />
    </div>
  );
}
