import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Link-preview cards read these fonts from disk at runtime (src/lib/og-card.tsx)
  outputFileTracingIncludes: {
    "/**": ["./src/app/fonts/og/**"],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
