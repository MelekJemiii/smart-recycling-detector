import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Smart Recycling', short_name: 'Which bin?', start_url: '/', display: 'standalone', background_color: '#bfe6f7', theme_color: '#bfe6f7', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }
}
