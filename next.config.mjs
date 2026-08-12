/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep the dev compiler isolated from production builds. Sharing `.next`
  // lets `next build` replace CSS and lazy chunks while `next dev` is still
  // serving them, which produces intermittent `/_next/static/*` 404s.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",

  async redirects() {
    return [
      // The SEO brief specified /seo-services; the site keeps every service
      // page under /services/<slug>, so the short URL points at the canonical
      // one rather than 404ing.
      {
        source: "/seo-services",
        destination: "/services/seo-services",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
