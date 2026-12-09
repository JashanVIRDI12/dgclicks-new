import type { Post } from "../types";
import { b2bLeadGenerationStrategies } from "./b2b-lead-generation-strategies";
import { chooseBestSeoCompany } from "./choose-best-seo-company";
import { googleAdsVsMetaAdsB2bRoi } from "./google-ads-vs-meta-ads-b2b-roi";
import { aeoVsSeoAiSearch } from "./aeo-vs-seo-ai-search";
import { creativeDesignAgency } from "./creative-design-agency";
import { customWebsiteDevelopmentVsTemplates } from "./custom-website-development-vs-templates";
import { digitalMarketingLeadGeneration } from "./digital-marketing-lead-generation";
import { digitalMarketingStrategy } from "./digital-marketing-strategy";
import { highConvertingWebsite } from "./high-converting-website";
import { howToChooseDigitalMarketingAgency } from "./how-to-choose-digital-marketing-agency";
import { landingPageOptimization } from "./landing-page-optimization";
import { performanceMarketing } from "./performance-marketing";
import { webDesignTips } from "./web-design-tips";
import { websiteDevelopmentCompany } from "./website-development-company";

/* ————————————————————————————————————————————————————————————————
   The blog registry — the only source the site reads from. The index
   listing, the lead card, prev/next and `generateStaticParams` all
   derive from it, so removing a post here removes it everywhere.

   Unlike the case study registry, order is not authored: POSTS is
   sorted by `date`, newest first. That is what makes the layout the
   brief asks for self-maintaining — publish a newer article and it
   takes the wide lead card, and the one it displaces drops into the
   three-column grid without anyone editing markup.

   Give posts distinct dates. The sort is stable, so two articles
   sharing a date fall back to the order they appear in SOURCES — which
   works, but makes the lead card depend on a line's position in a list
   rather than on the date, which is not what anyone reading this file
   would expect.

   Add a post: write the data file, import it, list it in SOURCES.
   ———————————————————————————————————————————————————————————————— */

const SOURCES: readonly Post[] = [
  b2bLeadGenerationStrategies,
  chooseBestSeoCompany,
  googleAdsVsMetaAdsB2bRoi,
  aeoVsSeoAiSearch,
  creativeDesignAgency,
  customWebsiteDevelopmentVsTemplates,
  digitalMarketingLeadGeneration,
  digitalMarketingStrategy,
  highConvertingWebsite,
  howToChooseDigitalMarketingAgency,
  landingPageOptimization,
  performanceMarketing,
  webDesignTips,
  websiteDevelopmentCompany,
];

export const POSTS: readonly Post[] = [...SOURCES].sort((a, b) =>
  b.date.localeCompare(a.date),
);

/** The newest post — the wide lead card on /blog. */
export const FEATURED: Post = POSTS[0];

/** Everything behind the lead, in the three-column grid. */
export const REST: readonly Post[] = POSTS.slice(1);

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

/** The posts either side of `slug` in publication order, wrapping. */
export function getNeighbours(slug: string) {
  const i = POSTS.findIndex((p) => p.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  const len = POSTS.length;
  return {
    prev: POSTS[(i - 1 + len) % len],
    next: POSTS[(i + 1) % len],
  };
}

/** Up to `limit` other posts, nearest neighbours first. */
export function getRelated(slug: string, limit = 3): readonly Post[] {
  const i = POSTS.findIndex((p) => p.slug === slug);
  if (i === -1) return POSTS.slice(0, limit);
  return [...POSTS.slice(i + 1), ...POSTS.slice(0, i)].slice(0, limit);
}

export {
  b2bLeadGenerationStrategies,
  chooseBestSeoCompany,
  googleAdsVsMetaAdsB2bRoi,
  aeoVsSeoAiSearch,
  creativeDesignAgency,
  customWebsiteDevelopmentVsTemplates,
  digitalMarketingLeadGeneration,
  digitalMarketingStrategy,
  highConvertingWebsite,
  howToChooseDigitalMarketingAgency,
  landingPageOptimization,
  performanceMarketing,
  webDesignTips,
  websiteDevelopmentCompany,
};
