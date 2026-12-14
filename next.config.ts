import type { NextConfig } from "next";

/**
 * Two builds share this code:
 *  - `npm run build`        → the real store (Vercel). API routes, MongoDB, payments.
 *  - `npm run build:pages`  → a static UI preview for GitHub Pages. Sample books,
 *                             no database, payments turned off.
 *
 * Files named `*.server.ts(x)` are only part of the real build, and
 * `*.static.tsx` only part of the preview build.
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = isStatic ? process.env.BASE_PATH ?? "/book-store" : "";

const nextConfig: NextConfig = {
  pageExtensions: isStatic ? ["tsx", "ts", "static.tsx"] : ["tsx", "ts", "server.tsx", "server.ts"],
  ...(isStatic ? { output: "export", trailingSlash: true, basePath, images: { unoptimized: true } } : {}),
  env: {
    NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "0",
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  serverExternalPackages: ["mongodb"],
};

export default nextConfig;
