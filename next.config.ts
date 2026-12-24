import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old duplicate of /terms: one address per page
  async redirects() {
    return [{ source: "/privacy/terms", destination: "/terms", permanent: true }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
