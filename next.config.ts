import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_GOOGLE_AUTH:
      process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET ? "1" : "",
  },
};

export default nextConfig;
