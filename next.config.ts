import type { NextConfig } from "next";

const fonts = ["./assets/**"];
const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/opengraph-image": fonts,
    "/r/[code]/opengraph-image": fonts,
    "/q/[id]/opengraph-image": fonts,
    "/ai/[id]/opengraph-image": fonts,
    "/b/[id]/opengraph-image": fonts,
  },
};

export default config;
