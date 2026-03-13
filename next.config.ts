import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Pages (next-on-pages) 対応
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
