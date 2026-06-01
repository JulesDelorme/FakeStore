/** @type {import('next').NextConfig} */
const backendOrigin = (process.env.API_PROXY_TARGET || 'http://localhost:3002').replace(/\/+$/, '');

const nextConfig = {
  // Proxy /api/* → Express server so cookies stay same-origin (no cross-port SameSite issues)
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3002/api/:path*',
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
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
