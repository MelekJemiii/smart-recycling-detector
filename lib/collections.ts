// Collection days. All dates are plain days, such as 2027-01-05, so time zones cannot move them.
import { KIND_INFO, type Kind } from './items'

export const REPEATS = { week: 'Every week', fortnight: 'Every two weeks', month: 'Every month' } as const
export type Repeat = keyof typeof REPEATS

export interface Collection {
  id: string
  kinds: Kind[]
  /** One day when the lorry comes. The others follow from it. */
  day: string
  repeat: Repeat
}

const number = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000
export const addDays = (day: string, n: number) => new Date((number(day) + n) * 86_400_000).toISOString().slice(0, 10)
export const today = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

export function comesOn({ day: first, repeat }: Collection, day: string): boolean {
  if (day < first) return false
  if (repeat === 'month') return day.slice(8) === first.slice(8)
  return (number(day) - number(first)) % (repeat === 'week' ? 7 : 14) === 0
}

/** The next day with a collection, with everything that is collected then. */
export function nextUp(all: Collection[], from: string): { day: string; kinds: Kind[] } | null {
  for (let i = 0; i < 62; i++) {
    const day = addDays(from, i)
    const kinds = [...new Set(all.filter((c) => comesOn(c, day)).flatMap((c) => c.kinds))]
    if (kinds.length) return { day, kinds }
  }
  return null
}

/** The weeks of a month, Monday first. Days of other months are empty. */
export function weeks(month: string): (string | null)[][] {
  const first = `${month}-01`
  const before = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7
  const days: (string | null)[] = Array(before).fill(null)
  for (let day = first; day.startsWith(month); day = addDays(day, 1)) days.push(day)
  while (days.length % 7) days.push(null)
  return Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7))
}

export const namesOf = (kinds: Kind[]) => {
  const [first, ...rest] = kinds.map((k) => KIND_INFO[k].name)
  const list = [first, ...rest.map((n) => n.toLowerCase())]
  return list.length < 2 ? (first ?? '') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`
}

/** For the phone's own calendar, with an alarm at 19:00 the evening before. */
export function toIcs(all: Collection[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '')
  const plain = (day: string) => day.replaceAll('-', '')
  const rule = { week: 'FREQ=WEEKLY', fortnight: 'FREQ=WEEKLY;INTERVAL=2', month: 'FREQ=MONTHLY' }
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Smart Recycling//Collections//EN',
    ...all.flatMap((c) => [
      'BEGIN:VEVENT', `UID:${c.id}@smart-recycling`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${plain(c.day)}`, `DTEND;VALUE=DATE:${plain(addDays(c.day, 1))}`, `RRULE:${rule[c.repeat]}`,
      `SUMMARY:Bins: ${namesOf(c.kinds).replace(/,/g, '\\,')}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Put the bin out', 'TRIGGER:-PT5H', 'END:VALARM', 'END:VEVENT',
    ]),
    'END:VCALENDAR', '',
  ].map((l) => (l ? l.match(/.{1,60}/gu)!.join('\r\n ') : l)).join('\r\n')
}
