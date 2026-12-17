import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      // Sóróya's full story used to be its own page; it now opens below the summary (<Detail>).
      // The browser keeps the #fragment, so /work/soroya/story#outcome lands on #outcome, open.
      { source: "/work/soroya/story", destination: "/work/soroya", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Plugins are named as strings: Turbopack can't pass JS functions to its Rust loader.
// Frontmatter is exported from each MDX file as `frontmatter` (see src/lib/case-studies.ts).
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", ["remark-mdx-frontmatter", { name: "frontmatter" }]],
  },
});

export default withMDX(nextConfig);
