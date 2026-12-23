/** @type {import('next').NextConfig} */
const nextConfig = {
  redirects: async () => [{ source: '/bins', destination: '/town', permanent: true }], // its name in the last version
  headers: async () => [{ source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }],
}

export default nextConfig
