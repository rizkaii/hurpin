import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.NODE_ENV === "production" && {
    output: "standalone",
  }),

  // Allow Next.js Image Optimization to serve from external domains
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "loremflickr.com",
      },
    ],
  },

  // Hint to Turbopack/webpack to tree-shake large packages
  experimental: {
    optimizePackageImports: ["framer-motion"],
  },

  // Empty turbopack config — silences the "webpack config without turbopack"
  // warning while still allowing Turbopack to run with its defaults
  turbopack: {},
};

export default nextConfig;