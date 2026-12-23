'use client'
import { useState } from 'react'
import { inkOn } from '@/lib/color'
import { KIND_INFO, stepsFor, type Item } from '@/lib/items'
import Bin from './Bin'
import ItemSearch, { type Answered } from './ItemSearch'
import TopBar from './TopBar'

interface AnswerProps {
  item: Answered
  photo: string
  color: string
  others: Item[]
  onCorrect: (item: Answered) => void
  onAgain: () => void
}

export default function Answer({ item, photo, color, others, onCorrect, onAgain }: AnswerProps) {
  const [wrong, setWrong] = useState(false)
  const info = KIND_INFO[item.kind]
  const on = inkOn(color)
  const steps = stepsFor(item)

  return (
    <div className="answer" style={{ '--bin': color, '--on': on } as React.CSSProperties}>
      <TopBar onHome={onAgain} />
      <main className="wrap grid">
        <div>
          <p className="what">{item.name}</p>
          <h1>{info.name}</h1>
          <ol data-one={steps.length === 1}>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <div className="row">
            <button className="btn" style={{ background: on, borderColor: on, color }} onClick={onAgain}>Sort another item</button>
            {info.dropOff && <a className="btn" href={`https://www.google.com/maps/search/${encodeURIComponent(info.dropOff)}`} target="_blank" rel="noopener noreferrer">Find a place near me</a>}
            <button className="btn" aria-expanded={wrong} onClick={() => setWrong(!wrong)}>This is wrong</button>
          </div>
          {wrong && (
            <div className="note stack">
              {others.length > 0 && <ul className="options">{others.map((it) => <li key={it.id}><button className="option" onClick={() => onCorrect(it)}>{it.name}</button></li>)}</ul>}
              <ItemSearch onAnswer={onCorrect} />
            </div>
          )}
          <p className="note">{item.byAi ? 'This item is not in our list, so an AI answered. ' : ''}Rules change from town to town. If yours says something else, follow it.</p>
        </div>
        <div className="drop">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local photo */}
          {photo && <img src={photo} alt="Your photo" />}
          <Bin color={`color-mix(in srgb, ${color} 72%, ${on})`} open />
        </div>
      </main>
    </div>
  )
}
