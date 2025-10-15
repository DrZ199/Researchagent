/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['openrouter.ai']
  }
  // Environment variables are automatically exposed if they start with NEXT_PUBLIC_
  // Private environment variables should NOT be exposed to the client
};

module.exports = nextConfig;
