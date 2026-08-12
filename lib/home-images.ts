import { img } from "./images";

/** Reuse a generic blur placeholder for generated homepage photography. */
const blur = img.dashboard.blurDataURL;

function gen(src: string, alt?: string) {
  return {
    src,
    width: 1600,
    height: 900,
    blurDataURL: blur,
    alt,
  };
}

/** Fresh AI-generated homepage photography — Digi Clicks studio shots may include our logo. */
export const homeImg = {
  seo: gen("/images/generated/home-seo-4k.webp"),
  web: gen("/images/generated/home-web-4k.webp"),
  ads: gen("/images/generated/home-ads-4k.webp"),
  social: gen("/images/generated/home-social-4k.webp"),
  design: gen("/images/generated/home-design-4k.webp"),
  team: gen("/images/generated/home-team-4k.webp"),
  freight: gen("/images/generated/serve-freight-4k.webp"),
  furniture: gen("/images/generated/serve-furniture-4k.webp"),
  restaurant: gen("/images/generated/serve-restaurant-4k.webp"),
  realestate: gen("/images/generated/serve-realestate-4k.webp"),
  printing: gen("/images/generated/serve-printing-4k.webp"),
  trades: gen("/images/generated/serve-trades-4k.webp"),
  ai: gen("/images/generated/home-ai-4k.webp"),
} as const;

export type HomeImage = (typeof homeImg)[keyof typeof homeImg];
