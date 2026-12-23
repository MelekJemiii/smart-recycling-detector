'use client'
import { useState } from 'react'
import { inkOn } from '@/lib/color'
import { findItem, KIND_INFO, stepsFor, type Item } from '@/lib/items'
import { useMemory } from '@/lib/store'
import { colorOf, inTown } from '@/lib/town'

const SAMPLES = ['Glass jar', 'Plastic bottle', 'Greasy pizza box', 'Fruit or vegetable peel', 'Battery', 'Drinking glass'].map((n) => findItem(n) as Item)

/** Real answers for a few items, in the colours of the person's town. */
export default function TryIt() {
  const { colors, choices } = useMemory()
  const [at, setAt] = useState(0)
  const item = inTown(SAMPLES[at], choices)
  const color = colorOf(item.kind, colors)
  return (
    <section className="tint" style={{ '--bin': color, '--on': inkOn(color) } as React.CSSProperties}>
      <div className="wrap">
        <div className="split" aria-live="polite">
          <div><p className="what">{item.name}</p><h2 className="giant">{KIND_INFO[item.kind].name}</h2></div>
          <ol>{stepsFor(item).slice(0, 3).map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
        <div className="row" style={{ marginTop: 48 }}>
          <strong>Try</strong>
          {SAMPLES.map((it, i) => <button key={it.id} className="chip" aria-pressed={i === at} onClick={() => setAt(i)}>{it.name}</button>)}
        </div>
      </div>
    </section>
  )
}
