import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3", "pg", "bwip-js"],
  images: { unoptimized: true },
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  outputFileTracingIncludes: {
    "/llms.txt": ["./src/data/llms/**"],
    "/llms-full.txt": ["./src/data/llms/**"],
  },
};

export default nextConfig;
