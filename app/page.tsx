'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Answer from '@/components/Answer'
import Bin from '@/components/Bin'
import ItemSearch, { type Answered } from '@/components/ItemSearch'
import TopBar from '@/components/TopBar'
import { inkOn } from '@/lib/color'
import { ITEMS, KIND_INFO, KINDS, type Item, type Kind } from '@/lib/items'
import { forgetLast, remember, useMemory } from '@/lib/store'

const byId = new Map(ITEMS.map((it) => [it.id, it]))

export default function HomePage() {
  const { colors, history } = useMemory()
  const [photo, setPhoto] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [over, setOver] = useState(false)
  const [guesses, setGuesses] = useState<Item[]>([])
  const [answer, setAnswer] = useState<Answered | null>(null)
  const [opened, setOpened] = useState<Kind | null>(null)
  const inside = useRef<HTMLElement>(null)
  const colorOf = (kind: Kind) => colors[kind] ?? KIND_INFO[kind].color

  const show = (item: Answered) => {
    remember(item.name, item.kind)
    setAnswer(item)
    window.scrollTo(0, 0)
  }
  const restart = () => {
    if (photo) URL.revokeObjectURL(photo)
    setPhoto('')
    setGuesses([])
    setAnswer(null)
    setError('')
  }

  const look = useCallback(async (file?: File | null) => {
    if (!file) return
    setError('')
    if (!file.type.startsWith('image/')) return setError('This is not a photo. Choose a JPEG, PNG or WebP picture.')
    const url = URL.createObjectURL(file)
    setPhoto(url)
    setStatus('Looking at your photo…')
    try {
      const { recognise } = await import('@/lib/vision')
      const { verdict, ids } = await recognise(file, (p) => setStatus(p < 100 ? `Getting the model ready, ${p}%. Only the first time.` : 'Looking at your photo…'))
      const found = ids.flatMap((id) => byId.get(id) ?? [])
      setGuesses(found)
      if (verdict === 'nothing') {
        setPhoto('')
        setError('No item was found in this photo. Get closer, with only the item in the picture.')
      } else if (verdict === 'sure') {
        remember(found[0].name, found[0].kind)
        setAnswer(found[0])
        window.scrollTo(0, 0)
      }
    } catch (e) {
      console.error(e)
      setPhoto('')
      setError('The photo could not be read. Check your connection, or type the name of the item.')
    }
    setStatus('')
  }, [])

  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      if (file) look(file)
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  }, [look])

  if (answer)
    return (
      <Answer
        key={answer.name}
        item={answer}
        photo={photo}
        color={colorOf(answer.kind)}
        others={guesses.filter((g) => g.name !== answer.name)}
        onCorrect={(item) => {
          forgetLast() // the wrong answer should not count
          show(item)
        }}
        onAgain={restart}
      />
    )

  if (photo && guesses.length)
    return (
      <>
        <TopBar onHome={restart} />
        <main className="wrap pick">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local photo */}
          <img src={photo} alt="Your photo" />
          <div className="stack">
            <h1>Which one is it?</h1>
            <p>The photo could be one of these.</p>
            {guesses.map((it) => (
              <button key={it.id} className="choice" style={{ '--bin': colorOf(it.kind), '--on': inkOn(colorOf(it.kind)) } as React.CSSProperties} onClick={() => show(it)}>
                {it.name} <span>{KIND_INFO[it.kind].name}</span>
              </button>
            ))}
            <ItemSearch onAnswer={show} />
            <div className="row"><button className="btn" onClick={restart}>Take another photo</button></div>
          </div>
        </main>
      </>
    )

  const most = Math.max(10, ...KINDS.map((k) => history.filter((h) => h.kind === k).length))
  return (
    <>
      <div className="home">
        <TopBar onHome={restart} />
        <main className="wrap ask">
          <h1>Which bin?</h1>
          <div className="stack">
            <label className="photo" data-over={over} onDragOver={(e) => (e.preventDefault(), setOver(true))} onDragLeave={() => setOver(false)} onDrop={(e) => (e.preventDefault(), setOver(false), look(e.dataTransfer.files[0]))}>
              <input type="file" accept="image/*" disabled={!!status} onChange={(e) => (look(e.target.files?.[0]), (e.target.value = ''))} aria-label="Take or choose a photo" />
              <strong role="status">{status || 'Take or choose a photo'}</strong>
              {!status && <span>It stays on your device</span>}
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <ItemSearch onAnswer={show} />
          </div>
        </main>
        <nav className="street" aria-label="Bins">
          <ul className="wrap bins">
            {KINDS.map((kind) => {
              const count = history.filter((h) => h.kind === kind).length
              return (
                <li key={kind}>
                  <button
                    aria-expanded={opened === kind}
                    onClick={() => {
                      setOpened(opened === kind ? null : kind)
                      setTimeout(() => inside.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
                    }}
                  >
                    <Bin color={colorOf(kind)} open={opened === kind} level={count / most} />
                    <span className="name">{KIND_INFO[kind].name}</span>
                    {count > 0 && <span className="sr">{count} sorted</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
      {opened && (
        <section ref={inside} className="wrap inside stack">
          <h2>{KIND_INFO[opened].name}</h2>
          <ul className="options">
            {ITEMS.filter((it) => it.kind === opened).map((it) => <li key={it.id}><button className="option" onClick={() => show(it)}>{it.name}</button></li>)}
          </ul>
        </section>
      )}
    </>
  )
}
