'use client'
import { inkOn } from '@/lib/color'
import { KIND_INFO } from '@/lib/items'
import type { Product } from '@/lib/product'
import { useMemory } from '@/lib/store'
import { colorOf, inTown } from '@/lib/town'
import type { Answered } from './ItemSearch'
import TopBar from './TopBar'

/** One product, one bin per part: the jar in glass, its lid in metal. */
export default function Packaging({ product, onPick, onAgain }: { product: Product; onPick: (item: Answered) => void; onAgain: () => void }) {
  const { colors, choices } = useMemory()
  const parts = product.parts.map((part) => ({ ...part, item: part.item && inTown(part.item, choices) }))
  return (
    <>
      <TopBar onHome={onAgain} />
      <main className="wrap page">
        <p className="lead"><strong>{product.name}</strong></p>
        <h1>{parts.length > 1 ? `${parts.length} parts to sort` : 'One part to sort'}</h1>
        <ul className="parts">
          {parts.map(({ name, item }) => {
            const color = item ? colorOf(item.kind, colors) : '#ffffff'
            return (
              <li key={name} style={{ '--bin': color, '--on': inkOn(color) } as React.CSSProperties}>
                <button disabled={!item} onClick={() => item && onPick({ ...item, name })}>
                  <span>{name}</span>
                  <strong>{item ? KIND_INFO[item.kind].name : 'Not known'}</strong>
                  <span>{item ? 'See what to do first' : 'Look for a mark on it, or take a photo'}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <p>Written by the volunteers of <a href="https://world.openfoodfacts.org">Open Food Facts</a>, and sorted with the rules of your town. Take the parts apart before you sort them.</p>
        <div className="row"><button className="btn" onClick={onAgain}>Sort something else</button></div>
      </main>
    </>
  )
}
