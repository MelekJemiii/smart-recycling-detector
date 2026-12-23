'use client'
import { useState } from 'react'
import { findItem, suggest, type Item } from '@/lib/items'

export interface Answered extends Pick<Item, 'name' | 'kind' | 'note' | 'only'> {
  byAi?: boolean
}

/** Find an item by name. An item that is not in the list goes to the AI, when the server has one. */
export default function ItemSearch({ onAnswer }: { onAnswer: (item: Answered) => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = text.trim()
    if (name.length < 2) return
    const known = findItem(name)
    if (known) return onAnswer(known)
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item: name.slice(0, 80) }) })
      const data = await res.json()
      if (res.ok) onAnswer({ name: name[0].toUpperCase() + name.slice(1), kind: data.kind, note: data.tip, byAi: true })
      else setMessage(res.status === 429 ? data.error : `"${name}" is not in the list. Try a simpler word, such as "bottle", or take a photo.`)
    } catch {
      setMessage('No connection. Check your network and try again.')
    }
    setBusy(false)
  }

  const options = suggest(text)
  return (
    <div className="search stack">
      <form onSubmit={submit}>
        <input value={text} onChange={(e) => (setText(e.target.value), setMessage(''))} placeholder="Or type it: egg box, battery" aria-label="Name of the item" maxLength={80} />
        <button className="btn btn-fill" disabled={busy || text.trim().length < 2}>{busy ? 'Looking…' : 'Find'}</button>
      </form>
      {options.length > 0 && <ul className="options">{options.map((it) => <li key={it.id}><button className="option" onClick={() => onAnswer(it)}>{it.name}</button></li>)}</ul>}
      {message && <p role="alert" className="error">{message}</p>}
    </div>
  )
}
