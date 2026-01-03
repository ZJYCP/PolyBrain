import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Enable React Strict Mode
  reactStrictMode: true,

  // Transpile workspace packages
  transpilePackages: ['@polybrain/types', '@polybrain/ui', '@polybrain/core'],

  // Environment variables available on the client
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  },

  // Experimental features
  experimental: {
    // Enable Turbopack for development (default in Next.js 15)
    // turbo: {},
  },
};

export default nextConfig;
