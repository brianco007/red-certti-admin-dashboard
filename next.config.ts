import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "selfless-love-production-d7ff.up.railway.app" },
    ],
  },
};

export default nextConfig;
