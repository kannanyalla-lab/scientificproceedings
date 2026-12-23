import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Content is edited live through the admin panel and read from Postgres on
  // each request, so pages render dynamically rather than at build time.
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Pages merged into other pages at the editor's request (December 2026).
  async redirects() {
    return [
      { source: "/policies/peer-review", destination: "/policies/author-guidelines#section-3", permanent: false },
      { source: "/policies/publishing-operations", destination: "/policies/publisher", permanent: false },
      { source: "/policies/open-access", destination: "/policies/author-guidelines#section-14", permanent: false },
    ];
  },
  experimental: {
    serverActions: { bodySizeLimit: "25mb" },
  },
};

export default nextConfig;
