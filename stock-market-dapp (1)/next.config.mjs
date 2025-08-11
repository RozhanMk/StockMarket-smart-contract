/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/StockMarket-smart-contract',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
