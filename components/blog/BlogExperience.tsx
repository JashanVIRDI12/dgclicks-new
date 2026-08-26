import BlogHero from "./BlogHero";
import { BlogListing, ListingCta } from "./BlogIndex";

/* ————————————————————————————————————————————————————————————————
   /blog — the index that fronts the individual articles.
   ———————————————————————————————————————————————————————————————— */

export default function BlogExperience() {
  return (
    <>
      <BlogHero />
      <BlogListing />
      <ListingCta />
    </>
  );
}
