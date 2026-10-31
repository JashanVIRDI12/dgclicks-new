import type { CaseStudy } from "./types";
import FileClose from "./FileClose";
import FileHero from "./FileHero";
import GalleryRail from "./GalleryRail";
import NextCase from "./NextCase";
import Story from "./Story";
import { closeOf, galleryOf, heroOf, nextOf, storyOf } from "./shown";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   One renderer for every case study — "the case file, in four acts".

   Masthead and project strip on navy; the story on a paper sheet in
   four chapters (challenge, approach, solution, results); the work on
   a pinned navy rail; the closing statement on azure; the next study
   growing into view. Adding a study still means writing data, not
   markup: every section reads the study's own fields (each handed only
   what it shows, see shown.ts), and a field the brief did not supply
   (figures, a quote, a year) is simply not shown.

   Dee Gee Graphics, our parent company, documents a company rather
   than a project; its `ecosystem` block fills the approach with its
   six-stage method, the solution with its two units, and the results
   with its own scale. It is no longer a separate document.
   ———————————————————————————————————————————————————————————————— */

export default function CaseStudyExperience({ study, next }: { study: CaseStudy; next?: CaseStudy }) {
  return (
    <div className={f.root}>
      <FileHero hero={heroOf(study)} />
      <Story study={storyOf(study)} />
      <GalleryRail data={galleryOf(study)} />
      <FileClose data={closeOf(study)} />
      {next && <NextCase next={nextOf(next)} />}
    </div>
  );
}
