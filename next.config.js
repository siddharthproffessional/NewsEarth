/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  // three.js ships untranspiled ESM in some sub-paths; let Next transpile it.
  transpilePackages: ["three"],
};

module.exports = nextConfig;
