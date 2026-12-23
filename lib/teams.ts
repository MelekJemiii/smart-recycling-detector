// The class challenge. Scores live on the device; a link carries them to another one.
import { KINDS, type Kind } from './items'

export interface Team {
  id: string
  name: string
  counts: Partial<Record<Kind, number>>
}
export const total = (team: Team) => KINDS.reduce((sum, k) => sum + (team.counts[k] ?? 0), 0)

/** Accepts only what a team can hold, because links and storage can be edited by anyone. */
export function cleanTeam(value: unknown): Team | null {
  if (typeof value !== 'object' || !value) return null
  const { id, name, counts } = value as Record<string, unknown>
  if (typeof id !== 'string' || !/^[\w-]{1,40}$/.test(id) || typeof name !== 'string' || !name.trim()) return null
  const kept = KINDS.flatMap((k) => {
    const n = Number((counts as Record<string, unknown> | null)?.[k])
    return Number.isInteger(n) && n > 0 && n < 100_000 ? [[k, n]] : []
  })
  return { id, name: name.trim().slice(0, 30), counts: Object.fromEntries(kept) }
}

export function toCode(team: Team): string {
  const bytes = new TextEncoder().encode(JSON.stringify(team))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
export function fromCode(code: string): Team | null {
  try {
    const bytes = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
    return cleanTeam(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}
