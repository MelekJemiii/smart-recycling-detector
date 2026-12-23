import type { Metadata } from 'next'
import MyBins from '@/components/MyBins'

export const metadata: Metadata = { title: 'My bins' }

export default function Page() {
  return <MyBins />
}
