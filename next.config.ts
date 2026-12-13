import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["unpdf"],
  poweredByHeader: false,
  compress: true,
  // Pull in only the parts of these libraries that are used.
  experimental: { optimizePackageImports: ["react-markdown", "remark-gfm"] },
};

export default nextConfig;
