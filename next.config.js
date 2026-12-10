/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async rewrites() {
    return {
      beforeFiles: [{ source: '/sw.js', destination: '/api/pwa-sw' }],
    };
  },
  // firebase-admin is external by default. Its Firestore client is optional, so
  // Turbopack does not bundle it unless it is a direct external dependency.
  serverExternalPackages: ['@google-cloud/firestore'],
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
  async redirects() {
    // Friendly shortcuts for app sections (people type these from memory).
    return [
      { source: '/dashboard', destination: '/app', permanent: false },
      { source: '/journal/:path*', destination: '/app/journal/:path*', permanent: false },
      { source: '/tasks/:path*', destination: '/app/tasks/:path*', permanent: false },
      { source: '/tags', destination: '/app/tags', permanent: false },
      { source: '/analytics', destination: '/app/analytics', permanent: false },
      { source: '/settings', destination: '/profile', permanent: false },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
};

module.exports = nextConfig;
