'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemory } from '@/lib/store'
import Icon from './Icon'

const LINKS = [['/town', 'My town'], ['/map', 'Drop-off map'], ['/guide', 'Guide'], ['/play', 'Play'], ['/class', 'Classes']]

export default function TopBar({ onHome }: { onHome?: () => void }) {
  const path = usePathname()
  const { town, teams, playing } = useMemory()
  const team = teams.find((t) => t.id === playing)
  return (
    <header className="wrap top">
      <Link href="/" className="logo" onClick={onHome}>Smart Recycling</Link>
      {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>)}
      <span className="where">{team && <span>Sorting: {team.name}</span>}{town && <span className="row"><Icon name="pin" /> {town}</span>}</span>
    </header>
  )
}
