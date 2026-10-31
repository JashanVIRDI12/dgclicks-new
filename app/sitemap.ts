import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { POSTS } from "@/components/blog/posts";
import { CASE_STUDIES } from "@/components/case-studies/studies";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/* Static routes are discovered from the app directory at build time, so a
   new page.tsx appears in the sitemap without anyone editing this file.
   Dynamic segments ([slug]) and private folders (_x, (group) is flattened)
   are skipped here; their URLs come from the registries below. */
function staticRoutes(dir = path.join(process.cwd(), "app"), base = ""): string[] {
  const routes: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name === "page.tsx") routes.push(base || "/");
    if (!entry.isDirectory()) continue;
    const name = entry.name;
    if (name.startsWith("_") || name.startsWith("[") || name.startsWith("@")) continue;
    const segment = name.startsWith("(") ? "" : `/${name}`;
    routes.push(...staticRoutes(path.join(dir, name), base + segment));
  }
  return routes;
}

/* Real pages that must stay out of search: the enquiry confirmation
   (noindex — see app/thank-you/page.tsx). */
const UNLISTED = new Set(["/thank-you"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = staticRoutes()
    .filter((route) => !UNLISTED.has(route))
    .sort()
    .map((route) => ({ url: absoluteUrl(route) }));

  const posts = POSTS.map((p) => ({
    url: absoluteUrl(`/blog/${p.slug}`),
    lastModified: p.updated ?? p.date,
  }));

  const studies = CASE_STUDIES.map((s) => ({
    url: absoluteUrl(`/case-studies/${s.slug}`),
  }));

  return [...pages, ...posts, ...studies];
}
