/** @type {import('next').NextConfig} */
const nextConfig = {
  // Written to out/ and served as static assets by the Worker.
  output: 'export',
  turbopack: { root: __dirname },
};

module.exports = nextConfig;
