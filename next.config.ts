import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["groq-sdk"],
  },
};

// Fix SSL certificate issue on Windows
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

export default nextConfig;