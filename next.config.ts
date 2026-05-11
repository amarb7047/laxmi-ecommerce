import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use "standalone" for Docker/traditional hosting, REMOVE for Vercel
  // output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
