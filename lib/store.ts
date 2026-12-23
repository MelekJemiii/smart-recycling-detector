'use client'
// What the app remembers, on this device only.
import { useSyncExternalStore } from 'react'
import { REPEATS, type Collection } from './collections'
import { KINDS, type Kind } from './items'
import type { Point } from './places'
import { cleanTeam, type Team } from './teams'
import { RULES, type Choices, type Colors } from './town'

export interface Sorted {
  name: string
  kind: Kind
  at: number
  /** The team that got the point. */
  team?: string
}
interface Memory {
  town: string
  point: Point | null
  colors: Colors
  choices: Choices
  collections: Collection[]
  history: Sorted[]
  /** Items to see again in the game. */
  hard: string[]
  teams: Team[]
  /** The team that is sorting now. */
  playing: string
}

const KEY = 'smart-recycling'
const EMPTY: Memory = { town: '', point: null, colors: {}, choices: {}, collections: [], history: [], hard: [], teams: [], playing: '' }
const listeners = new Set<() => void>()
let memory: Memory | undefined

const isKind = (k: unknown): k is Kind => KINDS.includes(k as Kind)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const entries = (v: unknown) => Object.entries(typeof v === 'object' && v ? v : {})

function read(): Memory {
  if (memory) return memory
  memory = EMPTY
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    memory = {
      town: typeof saved.town === 'string' ? saved.town.slice(0, 80) : '',
      point: Number.isFinite(saved.point?.lat) && Number.isFinite(saved.point?.lng) ? { lat: saved.point.lat, lng: saved.point.lng } : null,
      colors: Object.fromEntries(entries(saved.colors).filter(([k, v]) => isKind(k) && /^#[0-9a-f]{6}$/i.test(String(v)))),
      choices: Object.fromEntries(entries(saved.choices).filter(([k, v]) => RULES.some((r) => r.id === k) && typeof v === 'boolean')),
      collections: (list(saved.collections) as Collection[]).filter((c) => c && typeof c.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(c.day) && c.repeat in REPEATS && list(c.kinds).length > 0 && c.kinds.every(isKind)),
      history: (list(saved.history) as Sorted[]).filter((h) => isKind(h?.kind) && typeof h.name === 'string' && Number.isFinite(h.at)),
      hard: list(saved.hard).filter((id): id is string => typeof id === 'string'),
      teams: list(saved.teams).flatMap((t) => cleanTeam(t) ?? []),
      playing: typeof saved.playing === 'string' ? saved.playing : '',
    }
  } catch {} // storage is blocked or damaged: start empty
  return memory
}

function write(change: Partial<Memory>) {
  memory = { ...read(), ...change }
  try {
    localStorage.setItem(KEY, JSON.stringify(memory))
  } catch {}
  listeners.forEach((tell) => tell())
}

const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
export const useMemory = () => useSyncExternalStore(subscribe, read, () => EMPTY)

const count = (team: string | undefined, kind: Kind, by: number) =>
  read().teams.map((t) => (t.id === team ? { ...t, counts: { ...t.counts, [kind]: Math.max(0, (t.counts[kind] ?? 0) + by) } } : t))

export function remember(name: string, kind: Kind) {
  const { playing, history, teams } = read()
  const team = teams.some((t) => t.id === playing) ? playing : undefined
  write({ history: [{ name, kind, at: Date.now(), ...(team && { team }) }, ...history].slice(0, 500), teams: count(team, kind, 1) })
}
export function forgetLast() {
  const [last, ...rest] = read().history
  if (last) write({ history: rest, teams: count(last.team, last.kind, -1) })
}
export const clearHistory = () => write({ history: [] })

export const setPlace = (town: string, point: Point | null) => write({ town, point })
export const setColor = (kind: Kind, color: string) => write({ colors: { ...read().colors, [kind]: color } })
export const setColors = (colors: Colors) => write({ colors })
export const setChoice = (rule: string, yes: boolean) => write({ choices: { ...read().choices, [rule]: yes } })
export const addCollection = (c: Omit<Collection, 'id'>) => write({ collections: [...read().collections, { ...c, id: crypto.randomUUID() }] })
export const removeCollection = (id: string) => write({ collections: read().collections.filter((c) => c.id !== id) })
export const setHard = (id: string, hard: boolean) => write({ hard: [...read().hard.filter((h) => h !== id), ...(hard ? [id] : [])] })

export function addTeam(name: string) {
  const id = crypto.randomUUID()
  write({ teams: [...read().teams, { id, name: name.trim().slice(0, 30), counts: {} }], playing: id })
}
/** A team from another device replaces its older copy here. */
export const importTeam = (team: Team) => write({ teams: [...read().teams.filter((t) => t.id !== team.id), team] })
export const removeTeam = (id: string) => write({ teams: read().teams.filter((t) => t.id !== id) })
export const play = (id: string) => write({ playing: id })
