'use client'
import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { addDays, namesOf, nextUp, today as todayIs } from '@/lib/collections'
import { useMemory } from '@/lib/store'
import Icon from './Icon'

/** The evening before a collection, and on the day itself, the start page says which bin goes out. */
export default function Tonight() {
  const { collections } = useMemory()
  const today = useSyncExternalStore(() => () => {}, () => todayIs(), () => '')
  const next = today ? nextUp(collections, today) : null
  if (!next || next.day > addDays(today, 1)) return null
  return <p className="tile dark"><Icon name="bell" size={30} /><span><strong>{next.day === today ? 'Today' : 'Put out tonight'}: {namesOf(next.kinds).toLowerCase()}.</strong> <Link href="/town">My town</Link></span></p>
}
