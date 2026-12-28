import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep canonical and social metadata in the initial document head.
  htmlLimitedBots: /.*/,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
