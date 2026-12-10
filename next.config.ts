import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // images are pre-resized by scripts/resize-images.mjs, so the host doesn't
    // resize them on every request (see docs/decisions/0002-pre-resized-images.md)
    unoptimized: true,
  },
};

export default nextConfig;
