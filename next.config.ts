import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.journario.com',
          },
        ],
        destination: 'https://journario.com/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
