/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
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
