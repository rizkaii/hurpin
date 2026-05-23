import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "standalone" is a production-only output mode.
  // In development it is ignored by Next.js but keeping it can cause
  // confusion, so we gate it behind an env check.
  ...(process.env.NODE_ENV === "production" && { output: "standalone" }),
};

export default nextConfig;
