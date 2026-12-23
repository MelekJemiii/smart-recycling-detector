import type { Metadata } from 'next'
import DropOff from '@/components/DropOff'

export const metadata: Metadata = { title: 'Drop-off map' }

export default function Page() {
  return <DropOff />
}
