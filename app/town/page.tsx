import type { Metadata } from 'next'
import Town from '@/components/Town'

export const metadata: Metadata = { title: 'My town' }

export default function Page() {
  return <Town />
}
