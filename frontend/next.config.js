/** @type {import('next').NextConfig} */
const nextConfig = {
  // Written to out/ and served as static assets by the Worker.
  output: 'export',
  // Writes en/index.html, so the address is /en/ and Cloudflare redirects /en to it.
  trailingSlash: true,
  // Each language has its own root layout, so the 404 page needs a file outside both.
  experimental: { globalNotFound: true },
  turbopack: { root: __dirname },
};

module.exports = nextConfig;
