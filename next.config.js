/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
    unoptimized: true
  },
  experimental: {
    // sql.js uses WebAssembly and can't be bundled for static generation
    serverComponentsExternalPackages: ['sql.js']
  }
}

module.exports = nextConfig
