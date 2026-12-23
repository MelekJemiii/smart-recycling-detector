'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function TopBar({ onHome }: { onHome?: () => void }) {
  const path = usePathname()
  return (
    <header className="wrap top">
      <Link href="/" className="logo" onClick={onHome}>Smart Recycling</Link>
      <Link href="/play" aria-current={path === '/play' ? 'page' : undefined}>Play</Link>
      <Link href="/bins" aria-current={path === '/bins' ? 'page' : undefined}>My bins</Link>
    </header>
  )
}
