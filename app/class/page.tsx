import type { Metadata } from 'next'
import Classes from '@/components/Classes'

export const metadata: Metadata = { title: 'For classes' }

export default function Page() {
  return <Classes />
}
