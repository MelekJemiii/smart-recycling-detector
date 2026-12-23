'use client'
import { inkOn } from '@/lib/color'
import { comesOn, namesOf, weeks, type Collection } from '@/lib/collections'
import { colorOf, type Colors } from '@/lib/town'

/** One month, with a coloured square on each collection day. */
export default function Month({ month, collections, colors, today }: { month: string; collections: Collection[]; colors: Colors; today?: string }) {
  return (
    <table className="month">
      <thead><tr>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <th key={d} scope="col">{d}</th>)}</tr></thead>
      <tbody>
        {weeks(month).map((week, i) => (
          <tr key={i}>
            {week.map((day, j) => {
              const kinds = day ? collections.filter((c) => comesOn(c, day)).flatMap((c) => c.kinds) : []
              const paint = [...new Set(kinds.map((k) => colorOf(k, colors)))]
              const share = 100 / paint.length
              return (
                <td key={j}>
                  {day && (
                    <span data-today={day === today} title={kinds.length ? namesOf([...new Set(kinds)]) : undefined} style={paint.length ? { background: `linear-gradient(90deg, ${paint.map((c, n) => `${c} ${n * share}% ${(n + 1) * share}%`).join(', ')})`, color: paint.length === 1 ? inkOn(paint[0]) : '#fff', textShadow: paint.length > 1 ? '0 0 3px #000, 0 0 3px #000' : undefined } : undefined}>
                      {Number(day.slice(8))}
                      {kinds.length > 0 && <span className="sr">, {namesOf([...new Set(kinds)])}</span>}
                    </span>
                  )}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
