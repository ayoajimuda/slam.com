import withSerwistInit from "@serwist/next";

// Where the Django API runs. Next.js forwards every /api/* request there, so the browser only
// ever talks to this site and the login cookie stays first-party. Set API_URL before
// `npm run build` on the live site (rewrites are fixed at build time).
const API_URL = process.env.API_URL || "http://127.0.0.1:8000";

const withSerwist = withSerwistInit({
  swSrc: "app/sw.js",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

// Where the Django API runs. Next.js forwards every /api/* request there, so the browser only
// ever talks to this site and the login cookie stays first-party. Set API_URL before
// `npm run build` on the live site (rewrites are fixed at build time).
const API_URL = process.env.API_URL || "http://127.0.0.1:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
<<<<<<< HEAD
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
=======
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }]
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "slam-images.imgix.net" },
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

export default withSerwist(nextConfig);