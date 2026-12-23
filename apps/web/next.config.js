/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: process.env.GITHUB_PAGES ? `/${process.env.GITHUB_PAGES_REPO || "SPORTVERSE"}` : "",
  assetPrefix: process.env.GITHUB_PAGES ? `/${process.env.GITHUB_PAGES_REPO || "SPORTVERSE"}/` : "",
  images: { unoptimized: true },
  trailingSlash: true
};

module.exports = nextConfig;
