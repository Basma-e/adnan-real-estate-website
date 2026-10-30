import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth.js and Prisma run at request time. Cache Components rejects that
  // unless every call sits inside Suspense, so the classic renderer stays on.
  cacheComponents: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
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
