import { securityHeaders } from './lib/headers.mjs'

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  redirects: async () => [{ source: '/bins', destination: '/town', permanent: true }], // its name in the last version
  headers: async () => [
    { source: '/:path*', headers: securityHeaders(process.env.NODE_ENV === 'development') },
    { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
  ],
}

export default nextConfig
