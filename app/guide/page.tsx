import type { Metadata } from 'next'
import Guide from '@/components/Guide'

export const metadata: Metadata = { title: 'Guide' }

export default function Page() {
  return <Guide />
}
