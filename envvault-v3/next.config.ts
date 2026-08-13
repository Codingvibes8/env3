import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React strict mode for better development checks
  reactStrictMode: true,
  // Produce a standalone output for Vercel deployment
  output: 'standalone',
  // Reduce bundle size
  compress: true,
  // Handle potential SSR issues gracefully
  poweredByHeader: false,
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
