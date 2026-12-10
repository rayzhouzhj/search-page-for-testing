import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // A stray lockfile exists in the parent directories; anchor tracing to
  // this project so builds stay deterministic.
  outputFileTracingRoot: path.join(__dirname, "./"),
};

export default nextConfig;
