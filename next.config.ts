import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Hides the floating Next.js development tools bubble (bottom-left).
  devIndicators: false,
  images: {
    formats: ["image/webp"],
  },
};

export default nextConfig;
