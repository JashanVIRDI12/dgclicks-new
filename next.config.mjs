/** @type {import('next').NextConfig} */
const dev = process.env.NODE_ENV === "development";

const nextConfig = {
  reactStrictMode: true,
  // Static HTML export for cPanel / public_html hosting. Development runs
  // as a normal server so the rewrite below can reach the chat endpoint.
  ...(dev ? {} : { output: "export" }),
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Keep the dev compiler isolated from production builds. Sharing `.next`
  // lets `next build` replace CSS and lazy chunks while `next dev` is still
  // serving them, which produces intermittent `/_next/static/*` 404s.
  distDir: dev ? ".next-dev" : ".next",
};

// Digi, the AI assistant, talks to public/api/chat.php. On the live site
// Apache runs it directly; in development `npm run dev` starts it in a PHP
// container on port 8767 (scripts/dev-chat.sh) and this route reaches it.
if (dev) {
  nextConfig.rewrites = async () => [
    { source: "/api/chat-dev/", destination: "http://127.0.0.1:8767/chat.php" },
  ];
}

export default nextConfig;
