import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Production-only standalone output
  ...(process.env.NODE_ENV === "production" && { output: "standalone" }),

  // ── Docker Desktop Windows optimizations ────────────────────────────────
  // Disable Turbopack — it uses Rust native filesystem watchers (inotify)
  // that are unreliable on Windows bind mounts via WSL2/Hyper-V.
  // Webpack + polling is significantly more stable in this environment.
  experimental: {
    turbo: undefined,
  },

  // Webpack config: use polling-based file watching instead of inotify.
  // This prevents the "slow filesystem" / FATAL Turbopack crash on
  // Docker Desktop Windows bind mounts.
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      config.watchOptions = {
        // Poll every 1000ms — low enough for responsive HMR,
        // high enough to not spike CPU
        poll: 1000,
        // Ignore node_modules and build artifacts to reduce file scan load
        ignored: [
          "**/node_modules/**",
          "**/.next/**",
          "**/public/assets/vid/**",  // large video files — no need to watch
          "**/public/audio/**",        // large audio files
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
