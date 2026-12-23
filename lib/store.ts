'use client'
// What the app remembers, on this device only.
import { useSyncExternalStore } from 'react'
import { KINDS, type Kind } from './items'

export interface Sorted {
  name: string
  kind: Kind
  at: number
}
interface Memory {
  colors: Partial<Record<Kind, string>>
  history: Sorted[]
}

const KEY = 'smart-recycling'
const EMPTY: Memory = { colors: {}, history: [] }
const listeners = new Set<() => void>()
let memory: Memory | undefined

function read(): Memory {
  if (memory) return memory
  memory = EMPTY
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const isKind = (k: unknown) => KINDS.includes(k as Kind)
    memory = {
      colors: Object.fromEntries(Object.entries(saved.colors ?? {}).filter(([k, v]) => isKind(k) && /^#[0-9a-f]{6}$/i.test(String(v)))),
      history: (saved.history ?? []).filter((h: Sorted) => isKind(h?.kind) && typeof h.name === 'string'),
    }
  } catch {} // storage is blocked or damaged: start empty
  return memory
}

function write(next: Memory) {
  memory = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((tell) => tell())
}

const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
export const useMemory = () => useSyncExternalStore(subscribe, read, () => EMPTY)

export const remember = (name: string, kind: Kind) => write({ ...read(), history: [{ name, kind, at: Date.now() }, ...read().history].slice(0, 500) })
export const forgetLast = () => write({ ...read(), history: read().history.slice(1) })
export const setColor = (kind: Kind, color: string) => write({ ...read(), colors: { ...read().colors, [kind]: color } })
export const resetColors = () => write({ ...read(), colors: {} })
export const clearHistory = () => write({ ...read(), history: [] })
