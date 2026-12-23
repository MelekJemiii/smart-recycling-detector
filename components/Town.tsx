'use client'
import { useState, useSyncExternalStore } from 'react'
import { inkOn } from '@/lib/color'
import { namesOf, nextUp, REPEATS, toIcs, today as todayIs, type Repeat } from '@/lib/collections'
import { KIND_INFO, KINDS, type Kind } from '@/lib/items'
import { addCollection, clearHistory, removeCollection, setChoice, setColor, setColors, setPlace, useMemory } from '@/lib/store'
import { colorOf, PRESETS, RULES } from '@/lib/town'
import Bin from './Bin'
import Icon from './Icon'
import Month from './Month'
import TopBar from './TopBar'

const AT_HOME: Kind[] = ['plastic', 'metal', 'paper', 'glass', 'food', 'general']
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function Town() {
  const { town, colors, choices, collections, history } = useMemory()
  // Empty on the server, which does not know the person's date.
  const today = useSyncExternalStore(() => () => {}, () => todayIs(), () => '')
  const [shift, setShift] = useState(0)
  const [kinds, setKinds] = useState<Kind[]>([])
  const [day, setDay] = useState('')
  const [repeat, setRepeat] = useState<Repeat>('week')

  const month = today && new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1 + shift, 1)).toISOString().slice(0, 7)
  const next = today ? nextUp(collections, today) : null
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!kinds.length || !day) return
    addCollection({ kinds, day, repeat })
    setKinds([])
    setDay('')
  }
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toIcs(collections)], { type: 'text/calendar' }))
    a.download = 'bins.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <>
      <TopBar />
      <main className="wrap page">
        <div className="split head">
          <h1>Your town, your rules</h1>
          <p>Look at your town’s guide once and set it here. Every answer follows it. It is saved on this device only.</p>
        </div>

        <section className="card stack">
          <h2>Colours</h2>
          <div className="row">
            <span>Usual colours in</span>
            {PRESETS.map((p) => <button key={p.name} className="chip" onClick={() => setColors(p.colors)}>{p.name}</button>)}
            {Object.keys(colors).length > 0 && <button className="chip" onClick={() => setColors({})}>First colours</button>}
          </div>
          <ul className="colors">
            {KINDS.map((kind) => (
              <li key={kind}>
                <label>
                  <Bin color={colorOf(kind, colors)} />
                  {KIND_INFO[kind].name}
                  <input type="color" value={colorOf(kind, colors)} onChange={(e) => setColor(kind, e.target.value)} />
                </label>
              </li>
            ))}
          </ul>
          <p className="soft">Use the same colour twice if two materials share a bin.</p>
        </section>

        <section className="card stack">
          <h2>What your town takes</h2>
          <ul className="rules">
            {RULES.map((r) => (
              <li key={r.id}><label><span>{r.label}</span><input type="checkbox" role="switch" className="switch" checked={choices[r.id] ?? r.usual} onChange={(e) => setChoice(r.id, e.target.checked)} /></label></li>
            ))}
          </ul>
          <label className="field">Name of your town<input className="input" value={town} maxLength={80} onChange={(e) => setPlace(e.target.value, null)} placeholder="Shown at the top, and used by the drop-off map" /></label>
        </section>

        <section className="two">
          <div className="card stack">
            <div className="row">
              <h2 style={{ marginRight: 'auto' }}>{month ? monthName.format(new Date(`${month}-01T00:00:00Z`)) : 'Collections'}</h2>
              <button className="chip" onClick={() => setShift(shift - 1)}>Before</button>
              <button className="chip" onClick={() => setShift(shift + 1)}>After</button>
            </div>
            {month && <Month month={month} collections={collections} colors={colors} today={today} />}
          </div>
          <div className="stack">
            {next && (
              <div className="tile" style={{ background: colorOf(next.kinds[0], colors), color: inkOn(colorOf(next.kinds[0], colors)) }}>
                <p><strong>{next.day === today ? 'Today' : long.format(new Date(`${next.day}T00:00:00Z`))}</strong><br />{namesOf(next.kinds)}</p>
              </div>
            )}
            {collections.map((c) => (
              <div key={c.id} className="tile" style={{ background: '#fff' }}>
                <span className="dot" style={{ background: colorOf(c.kinds[0], colors) }} />
                <p><strong>{namesOf(c.kinds)}</strong><br />{REPEATS[c.repeat]}, from {long.format(new Date(`${c.day}T00:00:00Z`))}</p>
                <button className="chip push" aria-label={`Remove ${namesOf(c.kinds)}`} onClick={() => removeCollection(c.id)}><Icon name="trash" /></button>
              </div>
            ))}
            <form className="card stack" onSubmit={add}>
              <h3>Add a collection</h3>
              <div className="row" role="group" aria-label="What is collected">
                {AT_HOME.map((k) => <button type="button" key={k} className="chip" aria-pressed={kinds.includes(k)} onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])}>{KIND_INFO[k].name}</button>)}
              </div>
              <div className="two">
                <label className="field">Next time<input className="input" type="date" required value={day} onChange={(e) => setDay(e.target.value)} /></label>
                <label className="field">Repeat<select className="input" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>{Object.entries(REPEATS).map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
              </div>
              <button className="btn" disabled={!kinds.length || !day}><Icon name="plus" /> Add it</button>
            </form>
            {collections.length > 0 && (
              <div className="tile dark">
                <Icon name="bell" size={34} />
                <p><strong>Remind me the evening before</strong><br />Add this file to your phone’s calendar. It rings at 19:00.</p>
                <button className="btn btn-white push" onClick={download}>Get the file</button>
              </div>
            )}
          </div>
        </section>

        {history.length > 0 && (
          <section className="card stack">
            <h2>You sorted {history.length} {history.length === 1 ? 'item' : 'items'}</h2>
            <ul className="list">{history.slice(0, 20).map((h) => <li key={h.at}><span className="row"><span className="dot small" style={{ background: colorOf(h.kind, colors) }} /><span><strong>{h.name}</strong>, {KIND_INFO[h.kind].name.toLowerCase()}</span></span><span className="soft">{short.format(h.at)}</span></li>)}</ul>
            <div className="row"><button className="btn btn-pale" onClick={clearHistory}>Clear the list</button></div>
          </section>
        )}
      </main>
    </>
  )
}
