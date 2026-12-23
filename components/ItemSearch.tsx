'use client'
import { useState } from 'react'
import { findItem, suggest, type Item } from '@/lib/items'
import { isBarcode } from '@/lib/product'
import { useMemory } from '@/lib/store'
import { inTown } from '@/lib/town'
import Icon from './Icon'

export interface Answered extends Pick<Item, 'name' | 'kind' | 'note' | 'only'> {
  id?: string
  byAi?: boolean
}

/** Find an item by name. An item that is not in the list goes to the AI, when the server has one. */
export default function ItemSearch({ onAnswer, onPhoto, onCode }: { onAnswer: (item: Answered) => void; onPhoto?: (file?: File | null) => void; onCode?: (code: string) => void }) {
  const { choices } = useMemory()
  const found = (it: Item) => onAnswer(inTown(it, choices))
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = text.trim()
    if (busy || name.length < 2) return
    const digits = name.replace(/\s/g, '')
    if (onCode && isBarcode(digits)) return onCode(digits)
    const known = findItem(name)
    if (known) return found(known)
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
        <input value={text} onChange={(e) => (setText(e.target.value), setMessage(''))} placeholder="Pizza box, battery, yogurt pot…" aria-label="Name of the item" maxLength={80} />
        {onPhoto && (
          <label className="lens">
            <input type="file" accept="image/*" aria-label="Take or choose a photo" onChange={(e) => (onPhoto(e.target.files?.[0]), (e.target.value = ''))} />
            <Icon name="cam" size={28} />
          </label>
        )}
        <button className="btn">{busy ? 'Looking…' : 'Find the bin'}</button>
      </form>
      {options.length > 0 && <ul className="options">{options.map((it) => <li key={it.id}><button className="option" onClick={() => found(it)}>{it.name}</button></li>)}</ul>}
      {message && <p role="alert" className="error">{message}</p>}
    </div>
  )
}
