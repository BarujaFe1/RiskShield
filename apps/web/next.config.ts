import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export keeps the Live Demo deployable without a Python runtime.
  output: "export",
  images: { unoptimized: true },
  basePath: isGitHubPages ? "/RiskShield" : "",
  assetPrefix: isGitHubPages ? "/RiskShield" : "",
};

export default nextConfig;
