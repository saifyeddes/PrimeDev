import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Free-license photos from Unsplash (see src/lib/photos.ts), resized by Unsplash
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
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
