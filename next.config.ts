import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Free-license photos from Unsplash (see src/lib/photos.ts)
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }],
  },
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
