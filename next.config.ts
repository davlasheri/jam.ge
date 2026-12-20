import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true builds a static demo site for GitHub Pages:
 * no server, so the API route is left out and demo data runs in the browser.
 * The API route file is named route.api.ts so it is only picked up in server builds.
 */
const pages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = pages
  ? {
      output: "export",
      basePath: "/jam.ge",
      env: { NEXT_PUBLIC_BASE_PATH: "/jam.ge" },
      trailingSlash: true,
      images: { unoptimized: true },
      pageExtensions: ["tsx", "ts"],
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      pageExtensions: ["tsx", "ts", "api.ts"],
    };

export default {
  ...nextConfig,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
} satisfies NextConfig;
