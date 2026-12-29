import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets us use Tailwind classes in our pages.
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
