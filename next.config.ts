import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Fabric.js usa APIs do browser — desabilita SSR no canvas */
  webpack: (config) => {
    config.externals = [...(config.externals || []), { canvas: "canvas" }];
    return config;
  },
};

export default nextConfig;
