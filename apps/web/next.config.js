/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.GITHUB_PAGES ? "export" : undefined,
  basePath: process.env.GITHUB_PAGES ? `/${process.env.GITHUB_PAGES_REPO || "SPORTVERSE"}` : "",
  assetPrefix: process.env.GITHUB_PAGES ? `/${process.env.GITHUB_PAGES_REPO || "SPORTVERSE"}/` : "",
  images: { unoptimized: true },
  trailingSlash: true
};

module.exports = nextConfig;
