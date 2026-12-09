import type { NextConfig } from "next";

// The Stooopid Gliders skating site is plain HTML on GitHub Pages and uses
// relative asset paths, so it must be served under a URL that ends in "/".
const SKATE_ORIGIN = "https://stooopids.github.io/stooopidgliders";

const nextConfig: NextConfig = {
  // Keep "/skate/" from being redirected to "/skate" by Next's default
  // trailing-slash handling. proxy.ts restores that default for every other
  // path, so the rest of the site behaves as before.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      {
        source: "/skate/",
        destination: `${SKATE_ORIGIN}/`,
      },
      {
        source: "/skate/:path*",
        destination: `${SKATE_ORIGIN}/:path*`,
      },
    ];
  },
};

export default nextConfig;
