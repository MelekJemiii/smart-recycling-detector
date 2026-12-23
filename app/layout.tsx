import type { Metadata } from 'next'
import '@fontsource-variable/rubik'
import Offline from '@/components/Offline'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')),
  title: { default: 'Smart Recycling: which bin?', template: '%s | Smart Recycling' },
  description: 'Take a photo of something you want to throw away and see which bin it goes in. The photo stays on your device.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<Offline /></body>
    </html>
  )
}
