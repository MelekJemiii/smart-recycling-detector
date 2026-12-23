'use client'
import { useState } from 'react'
import { inkOn } from '@/lib/color'
import { ITEMS, KIND_INFO, KINDS, stepsFor, suggest, type Kind } from '@/lib/items'
import { useMemory } from '@/lib/store'
import { colorOf, inTown, townItems } from '@/lib/town'
import TopBar from './TopBar'

export default function Guide() {
  const { colors, choices } = useMemory()
  const [text, setText] = useState('')
  const [only, setOnly] = useState<Kind | ''>('')
  const all = text.trim().length > 1 ? suggest(text, 99).map((it) => inTown(it, choices)) : townItems(choices)
  const shown = all.filter((it) => !only || it.kind === only)
  return (
    <>
      <TopBar />
      <main className="wrap page">
        <div className="split head"><h1>The guide</h1><p>{ITEMS.length} items, each with what to do first. It follows the rules you set for your town.</p></div>
        <input className="input big" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search the guide" aria-label="Search the guide" />
        <div className="row" role="group" aria-label="Bin">
          <button className="chip" aria-pressed={!only} onClick={() => setOnly('')}>Everything</button>
          {KINDS.map((k) => <button key={k} className="chip" aria-pressed={only === k} onClick={() => setOnly(only === k ? '' : k)}><span className="dot small" style={{ background: colorOf(k, colors) }} />{KIND_INFO[k].name}</button>)}
        </div>
        {!shown.length && <p>Nothing here with this name. Try a simpler word, such as &quot;bottle&quot;.</p>}
        <div className="cards">
          {shown.map((it) => {
            const color = colorOf(it.kind, colors)
            return (
              <article key={it.id} className="card">
                <span className="tag" style={{ background: color, color: inkOn(color) }}>{KIND_INFO[it.kind].name}</span>
                <h2>{it.name}</h2>
                <p className="soft">{stepsFor(it).slice(0, it.note ? 1 : 2).join(' ')}</p>
              </article>
            )
          })}
        </div>
      </main>
    </>
  )
}
