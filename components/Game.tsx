'use client'
import { useEffect, useRef, useState } from 'react'
import { inkOn } from '@/lib/color'
import { newGame, type Round } from '@/lib/game'
import { KIND_INFO, stepsFor, type Kind } from '@/lib/items'
import { setHard, useMemory } from '@/lib/store'
import { colorOf as paint, townItems } from '@/lib/town'
import Bin from './Bin'
import TopBar from './TopBar'

export default function Game() {
  const { colors, choices, hard } = useMemory()
  const [rounds, setRounds] = useState<Round[]>([])
  const [answers, setAnswers] = useState<Kind[]>([])
  const [at, setAt] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  const colorOf = (kind: Kind) => paint(kind, colors)
  const start = () => {
    setRounds(newGame(townItems(choices), hard))
    setAnswers([])
    setAt(0)
  }

  const picked = answers[at]
  useEffect(() => {
    if (picked) next.current?.focus()
  }, [picked])

  const good = answers.filter((a, i) => a === rounds[i]?.item.kind).length
  const round = rounds[at]

  let body: React.ReactNode
  if (!rounds.length)
    body = (
      <>
        <h1>Can you sort ten things?</h1>
        <p className="lead">You get one item at a time. Choose its bin. {hard.length ? `${hard.length} from last time ${hard.length === 1 ? 'comes' : 'come'} back.` : 'The ones you miss come back next time.'}</p>
        <div className="row"><button className="btn" onClick={start}>Start</button></div>
      </>
    )
  else if (!round)
    body = (
      <>
        <h1>{good} out of {rounds.length}</h1>
        {good < rounds.length && (
          <div className="stack">
            <h2>To remember</h2>
            <ul className="list">
              {rounds.filter((r, i) => answers[i] !== r.item.kind).map(({ item }) => <li key={item.id}><span><strong>{item.name}</strong>. {stepsFor(item)[0]}</span><span>{KIND_INFO[item.kind].name}</span></li>)}
            </ul>
          </div>
        )}
        <div className="row"><button className="btn" onClick={start}>Play again</button></div>
      </>
    )
  else {
    const right = round.item.kind
    body = (
      <>
        <ol className="dots" aria-label={`Item ${at + 1} of ${rounds.length}`}>
          {rounds.map((r, i) => <li key={r.item.id} data-ok={answers[i] ? answers[i] === r.item.kind : undefined}>{answers[i] ? (answers[i] === r.item.kind ? '✓' : '×') : ''}</li>)}
        </ol>
        <h1>{round.item.name}</h1>
        <div className="targets">
          {round.choices.map((kind) => (
            <button key={kind} disabled={!!picked} data-state={picked && kind !== right && kind !== picked ? 'off' : undefined} onClick={() => (setAnswers([...answers, kind]), setHard(round.item.id, kind !== right))}>
              <Bin color={colorOf(kind)} open={!!picked && kind === right} />
              {KIND_INFO[kind].name}
            </button>
          ))}
        </div>
        {picked && (
          <div className="verdict" role="status" style={{ '--bin': colorOf(right), '--on': inkOn(colorOf(right)) } as React.CSSProperties}>
            <strong>{picked === right ? 'Right' : `No, it goes in: ${KIND_INFO[right].name}`}</strong>
            <p>{stepsFor(round.item)[0]}</p>
            <button ref={next} className="btn" onClick={() => setAt(at + 1)}>{at + 1 < rounds.length ? 'Next item' : 'See my score'}</button>
          </div>
        )}
      </>
    )
  }
  return (
    <div className="yellow full">
      <TopBar />
      <main className="wrap page"><div className="card game">{body}</div></main>
    </div>
  )
}
