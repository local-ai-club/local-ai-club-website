import type { NextConfig } from "next";

const pagesBasePath = process.env.PAGES_BASE_PATH?.trim().replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  experimental: {
    globalNotFound: true,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: import.meta.dirname,
  },
  ...(pagesBasePath ? { basePath: pagesBasePath } : {}),
};

export default nextConfig;
