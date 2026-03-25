import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Set Turbopack root to this project directory to avoid workspace detection issues
  turbopack: {
    root: path.resolve(__dirname),
  },

  // Redirect /opportunities/* to /deals/* for backwards compatibility
  async redirects() {
    return [
      {
        source: "/opportunities",
        destination: "/deals",
        permanent: true,
      },
      {
        source: "/opportunities/new",
        destination: "/deals/new",
        permanent: true,
      },
      {
        source: "/opportunities/:id",
        destination: "/deals/:id",
        permanent: true,
      },
      {
        source: "/opportunities/:id/:path*",
        destination: "/deals/:id/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
