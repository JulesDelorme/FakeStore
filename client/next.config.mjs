/** @type {import('next').NextConfig} */
const backendOrigin = (process.env.API_PROXY_TARGET || 'http://localhost:3002').replace(/\/+$/, '');

const nextConfig = {
  allowedDevOrigins: ['macbook-pro.local', '*.local'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      }
    ],
  },
};

export default nextConfig;
