import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth.js and Prisma run at request time. Cache Components rejects that
  // unless every call sits inside Suspense, so the classic renderer stays on.
  cacheComponents: false,
  // Old community pages from the previous site.
  async redirects() {
    return [
      { source: "/areas/castle-downs", destination: "/areas/north-edmonton", permanent: true },
      {
        source: "/areas/far-north-new-builds",
        destination: "/areas/north-edmonton",
        permanent: true,
      },
      {
        source: "/areas/mature-river-valley",
        destination: "/areas/central-edmonton",
        permanent: true,
      },
      {
        source: "/areas/edmonton-and-area",
        destination: "/areas/surrounding-area",
        permanent: true,
      },
    ];
  },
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
