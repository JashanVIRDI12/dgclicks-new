import type { CSSProperties } from "react";
import type { Study } from "./types";
import BriefArticle from "./BriefArticle";
import Build from "./Build";
import Debrief from "./Debrief";
import FileClose from "./FileClose";
import FileHero from "./FileHero";
import GalleryRail from "./GalleryRail";
import NextCase from "./NextCase";
import Specs from "./Specs";
import Story from "./Story";
import { fullOf, worldOf } from "./presentation";
import { buildOf, closeOf, debriefOf, galleryOf, heroOf, nextOf, specsOf, storyOf } from "./shown";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   One renderer for every case study — "the job file", worn in the
   client's own brand world.

     the masthead   — the client's photograph, the live site over it
     the spec sheet — the project on one datasheet: facts, services,
                      and what the client sells, as the brief lists it
     the story      — four chapters on a paper sheet (challenge,
                      approach, solution, results)
     Digi's debrief — the site's robot tells each challenge and what we
                      did about it, point by point
     the build      — the whole live home page, scrolled, beside what
                      the brief says we built
     the rail       — the pages and print, pinned and run sideways
     the close      — on azure, DigiClicks' own voice
     the next study — growing into view

   The navy sections take the client's world (presentation.ts) as CSS
   variables, so HK United reads royal blue, Payless navy and safety
   orange, Prince George navy and dispatch orange; the paper and the
   azure close stay the studio's. Adding a study still means writing
   data, not markup: each section is handed only what it shows
   (shown.ts), and a field the brief did not supply is simply not shown.
   ———————————————————————————————————————————————————————————————— */

export default function CaseStudyExperience({ study, next }: { study: Study; next?: Study }) {
  const w = worldOf(study);
  const world = {
    "--w-bg": w.bg,
    "--w-base": w.base,
    "--w-accent": w.accent,
    "--w-ink": w.ink,
  } as CSSProperties;

  if ("brief" in study) {
    return (
      <div className={f.root} style={world}>
        <div className={f.worldTop}>
          <FileHero hero={heroOf(study)} />
        </div>
        <BriefArticle blocks={study.brief} gallery={galleryOf(study)} full={fullOf(study)} />
        {next && <NextCase next={nextOf(next)} />}
      </div>
    );
  }

  return (
    <div className={f.root} style={world}>
      <div className={f.worldTop}>
        <FileHero hero={heroOf(study)} />
        <Specs data={specsOf(study)} />
      </div>
      <Story study={storyOf(study)} />
      <Debrief data={debriefOf(study)} accent={w.accent} />
      <Build data={buildOf(study)} />
      <GalleryRail data={galleryOf(study)} />
      <FileClose data={closeOf(study)} />
      {next && <NextCase next={nextOf(next)} />}
    </div>
  );
}
