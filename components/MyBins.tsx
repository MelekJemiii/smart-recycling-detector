'use client'
import { KIND_INFO, KINDS } from '@/lib/items'
import { clearHistory, resetColors, setColor, useMemory } from '@/lib/store'
import Bin from './Bin'
import TopBar from './TopBar'

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })

export default function MyBins() {
  const { colors, history } = useMemory()
  return (
    <>
      <TopBar />
      <main className="wrap game">
        <div className="stack">
          <h2 style={{ fontSize: '3rem' }}>My bins</h2>
          <p>Every town has its own colours. Set yours here, and use the same colour twice if two materials share a bin.</p>
        </div>
        <ul className="colors">
          {KINDS.map((kind) => (
            <li key={kind}>
              <label>
                <Bin color={colors[kind] ?? KIND_INFO[kind].color} />
                {KIND_INFO[kind].name}
                <input type="color" value={colors[kind] ?? KIND_INFO[kind].color} onChange={(e) => setColor(kind, e.target.value)} />
              </label>
            </li>
          ))}
        </ul>
        {Object.keys(colors).length > 0 && <div className="row"><button className="btn" onClick={resetColors}>Back to the first colours</button></div>}
        <section className="stack">
          <h2>{history.length ? `You sorted ${history.length} ${history.length === 1 ? 'item' : 'items'}` : 'Nothing sorted yet'}</h2>
          {history.length > 0 ? (
            <>
              <ul className="list">{history.slice(0, 30).map((h) => <li key={h.at}><span><strong>{h.name}</strong>, {KIND_INFO[h.kind].name.toLowerCase()}</span><span className="soft">{date.format(h.at)}</span></li>)}</ul>
              <p className="soft">This list is saved on this device only.</p>
              <div className="row"><button className="btn" onClick={clearHistory}>Clear the list</button></div>
            </>
          ) : (
            <p>Items you look up appear here, on this device only.</p>
          )}
        </section>
      </main>
    </>
  )
}
