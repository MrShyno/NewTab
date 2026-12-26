import type { NextConfig } from "next";

const isExtension = process.env.BUILD_TARGET === "extension";

const nextConfig: NextConfig = {
  cacheComponents: !isExtension,
  partialPrefetching: !isExtension,
  ...(isExtension
    ? {
        output: "export",
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
