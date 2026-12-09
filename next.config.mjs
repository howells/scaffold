import { createMDX } from "fumadocs-mdx/next";

/** @type {import("next").NextConfig} */
const nextConfig = {
  redirects: async () => [
    {
      destination: "/docs/overview",
      permanent: false,
      source: "/docs",
    },
  ],
};

const withMDX = createMDX();

export default withMDX(nextConfig);
