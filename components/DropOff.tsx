'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { findTown, isNeed, NEEDS, placesNear, showFar, type Need, type Place, type Point } from '@/lib/places'
import { setPlace, useMemory } from '@/lib/store'
import Icon from './Icon'
import TopBar from './TopBar'

const PlaceMap = dynamic(() => import('./PlaceMap'), { ssr: false })

export default function DropOff() {
  const { town, point } = useMemory()
  const [need, setNeed] = useState<Need>('batteries')
  const [found, setFound] = useState<{ from: Point; need: Need; places: Place[] } | null>(null)
  const [picked, setPicked] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const look = async (from: Point, what: Need) => {
    setBusy('Looking around you…')
    setError('')
    setPicked('')
    try {
      setFound({ from, need: what, places: await placesNear(from, what) })
    } catch {
      setError('The map service did not answer. Wait a minute and try again.')
    }
    setBusy('')
  }
  // The answer page links here with ?for=batteries
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('for')
    if (isNeed(wanted)) setNeed(wanted)
  }, [])

  const choose = (what: Need) => {
    setNeed(what)
    if (found) look(found.from, what)
  }
  const locate = () => {
    setBusy('Finding you…')
    setError('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => look({ lat: coords.latitude, lng: coords.longitude }, need),
      () => {
        setBusy('')
        setError('Your phone did not share its position. Type your town or street instead.')
      },
      { timeout: 15_000, maximumAge: 300_000 }
    )
  }
  const search = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = text.trim() || town
    if (!name) return
    setBusy('Finding this place…')
    setError('')
    try {
      const at = name === town && point ? point : await findTown(name)
      if (!at) throw new Error('unknown')
      if (!town || name === town) setPlace(name, at)
      await look(at, need)
    } catch (err) {
      setBusy('')
      setError(err instanceof Error && err.message === 'unknown' ? 'This place was not found. Add the country.' : 'The map service did not answer. Wait a minute and try again.')
    }
  }

  const list = found?.places ?? []
  const on = list.find((p) => p.id === picked)
  return (
    <div className="redpage">
      <TopBar />
      <main className="near">
        <div className="near-text stack">
          <h1>Not in a bin at all</h1>
          <p className="lead">Batteries start fires in lorries. Medicine, paint and old phones need a drop-off point.</p>
          <div className="row" role="group" aria-label="What do you have?">
            {(Object.keys(NEEDS) as Need[]).map((n) => <button key={n} className="chip" aria-pressed={n === need} onClick={() => choose(n)}>{NEEDS[n].name}</button>)}
          </div>
          <form className="row nowrap" onSubmit={search}>
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={town || 'Your town or street'} aria-label="Your town or street" />
            <button className="btn btn-white" disabled={!!busy}>Search</button>
          </form>
          <div className="row"><button className="btn btn-dark" onClick={locate} disabled={!!busy}><Icon name="pin" /> Use my position</button></div>
          {busy && <p role="status">{busy}</p>}
          {error && <p role="alert"><strong>{error}</strong></p>}
          {found && !busy && (
            <>
              <p role="status">{list.length ? `${list.length === 25 ? 'The 25 closest' : list.length} ${list.length === 1 ? 'place' : 'places'} for ${NEEDS[found.need].name.toLowerCase()} within 5 km.` : 'Nothing on the map within 5 km.'} {NEEDS[found.need].other}</p>
              <ul className="places">{list.slice(0, 8).map((p) => <li key={p.id}><button aria-pressed={p.id === picked} onClick={() => setPicked(p.id)}><strong>{p.name}</strong><span>{showFar(p.far)}</span></button></li>)}</ul>
              {on && <a className="btn btn-white" href={`https://www.openstreetmap.org/directions?route=${found.from.lat}%2C${found.from.lng}%3B${on.lat}%2C${on.lng}`} target="_blank" rel="noopener noreferrer">Show me the way</a>}
            </>
          )}
          {!found && <p>Your search goes to OpenStreetMap, whose volunteers keep this map. Check that a place still takes your item before a long trip.</p>}
        </div>
        <div className="near-map">
          {found ? <PlaceMap me={found.from} places={list} picked={picked} onPick={setPicked} /> : (
            <svg viewBox="0 0 760 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Drawing of a town map">
              <path fill="#eef3ec" d="M0 0h760v640H0z" /><path fill="#cfe6c6" d="M560 340q90-50 200-20v220q-130 40-210-40zM0 60q80-40 150 20t10 120L0 230z" />
              <path fill="none" stroke="#a9d6ee" strokeWidth="44" d="M-20 540q160-60 230-10t210-60 90-220 90-270" />
              <g fill="none" stroke="#fff"><path strokeWidth="13" d="M-10 340h780M330-10v660M60-10l520 660M-10 160l780 90M610-10L420 650" /><path strokeWidth="7" d="M-10 460l780-60M160-10v660M-10 90h780M700-10L560 650" /></g>
              {[[280, 250], [540, 210], [470, 430]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} fill="#d92d20" d="M0 0c-12-18-23-29-23-43a23 23 0 0 1 46 0c0 14-11 25-23 43z" />)}
              <circle cx="330" cy="340" r="15" fill="#10231a" stroke="#fff" strokeWidth="5" />
            </svg>
          )}
        </div>
      </main>
    </div>
  )
}
