/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Enable the app router output for Pages Functions (optional)
  output: 'standalone',
};

module.exports = nextConfig;