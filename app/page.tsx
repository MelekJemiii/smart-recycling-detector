'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import Answer from '@/components/Answer'
import Icon from '@/components/Icon'
import ItemSearch, { type Answered } from '@/components/ItemSearch'
import Live from '@/components/Live'
import Month from '@/components/Month'
import Packaging from '@/components/Packaging'
import Tonight from '@/components/Tonight'
import TopBar from '@/components/TopBar'
import TryIt from '@/components/TryIt'
import { namesOf, type Collection } from '@/lib/collections'
import { inkOn } from '@/lib/color'
import { ITEMS, KIND_INFO, type Item, type Kind } from '@/lib/items'
import { NEEDS } from '@/lib/places'
import { findProduct, type Product } from '@/lib/product'
import { forgetLast, remember, useMemory } from '@/lib/store'
import { colorOf as paint, townItems } from '@/lib/town'

const EXAMPLE: (Collection & { say: string })[] = [
  { id: 'a', kinds: ['plastic'], day: '2027-01-05', repeat: 'week', say: 'Every Tuesday' },
  { id: 'b', kinds: ['general'], day: '2027-01-07', repeat: 'fortnight', say: 'Every other Thursday' },
  { id: 'c', kinds: ['glass'], day: '2027-01-13', repeat: 'month', say: 'On the 13th, or any day in the street container' },
]
const MISTAKES = [
  ['Leave the cap on', 'A loose cap is too small for the machines. On the bottle, it gets recycled.'],
  ['Never pierce an aerosol', 'Empty it completely, then put it with metal.'],
  ['A drinking glass isn’t a jar', 'It melts at another temperature. It goes in general waste.'],
  ['Greasy pizza box? Often fine', 'Tear off the parts with food on them.'],
  ['Batteries burn', 'Tape the ends of lithium ones, and take them to a shop.'],
  ['No plastic in the food bin', 'Take off the sticker, and use a paper bag.'],
]

export default function HomePage() {
  const { colors, choices } = useMemory()
  const [photo, setPhoto] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [over, setOver] = useState(false)
  const [guesses, setGuesses] = useState<Item[]>([])
  const [answer, setAnswer] = useState<Answered | null>(null)
  const [live, setLive] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)
  const colorOf = (kind: Kind) => paint(kind, colors)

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
    setProduct(null)
    setLive(false)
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
      const byId = new Map(townItems(choices).map((it) => [it.id, it]))
      const { recognise } = await import('@/lib/vision')
      const { verdict, ids } = await recognise(file, (p) => setStatus(p < 100 ? `Getting the model ready, ${p}%. Only the first time.` : 'Looking at your photo…'), (id) => byId.get(id)?.kind ?? '')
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
  }, [choices])

  const lookUp = async (code: string) => {
    setLive(false)
    setError('')
    setStatus('Looking up the barcode…')
    try {
      const found = await findProduct(code)
      if (found?.parts.length) setProduct(found)
      else setError(found ? `Nobody has described the packaging of ${found.name} yet. Take a photo of it, or type what it is.` : 'This barcode is not in the database. Take a photo, or type what it is.')
    } catch {
      setError('The product database did not answer. Check your connection, or take a photo.')
    }
    setStatus('')
  }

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

  if (live)
    return (
      <Live
        onClose={() => setLive(false)}
        onCode={lookUp}
        onPhoto={(file) => {
          setLive(false)
          look(file)
        }}
      />
    )

  if (product) return <Packaging product={product} onPick={show} onAgain={restart} />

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

  return (
    <>
      <div className="sky" data-over={over} onDragOver={(e) => (e.preventDefault(), setOver(true))} onDragLeave={() => setOver(false)} onDrop={(e) => (e.preventDefault(), setOver(false), look(e.dataTransfer.files[0]))}>
        <TopBar onHome={restart} />
        <main className="hero">
          <h1>Which bin?</h1>
          <p>Show it to the camera or type its name. You get the right bin for your town, and what to do first.</p>
          <ItemSearch onAnswer={show} onPhoto={look} onCode={lookUp} />
          <button className="btn btn-white" onClick={() => setLive(true)}><Icon name="code" /> Scan it live, or its barcode</button>
          <Tonight />
          {status && <p role="status"><strong>{status}</strong></p>}
          {error && <p className="error" role="alert">{error}</p>}
        </main>
        <Image src="/bins.webp" alt="Five bins in a row. The green one is open and a jam jar falls into it" width={1600} height={800} priority className="bins" />
      </div>
      <TryIt />

      <section className="white">
        <div className="wrap sec">
          <div className="split"><h2 className="big">Your town, your rules</h2><p>Colours and rules change from town to town. Set yours once, and every answer follows it.</p></div>
          <div className="two">
            <div className="card pale"><h3>An example: January 2027</h3><Month month="2027-01" collections={EXAMPLE} colors={colors} /></div>
            <div className="stack">
              {EXAMPLE.map((c) => <div key={c.id} className="tile pale"><span className="dot" style={{ background: colorOf(c.kinds[0]) }} /><p><strong>{namesOf(c.kinds)}</strong><br />{c.say}</p></div>)}
              <div className="tile dark"><Icon name="bell" size={34} /><p><strong>Remind me the evening before</strong><br />At 19:00, in your phone’s calendar</p></div>
              <div className="row"><Link className="btn" href="/town">Set up my town</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="red">
        <div className="wrap sec split">
          <h2 className="big">Not in a bin at all</h2>
          <div className="stack">
            <p>Batteries start fires in lorries. Medicine, paint and old phones need a drop-off point. See the ones near you.</p>
            <div className="row">{(['batteries', 'medicine', 'electronics', 'clothes'] as const).map((n) => <Link key={n} className="btn btn-white" href={`/map?for=${n}`}>{NEEDS[n].name}</Link>)}</div>
          </div>
        </div>
      </section>

      <section className="sky">
        <div className="wrap sec">
          <div className="split"><h2 className="big">Six things people get wrong</h2><p>The guide has {ITEMS.length} items, with what to do first for each one.</p></div>
          <Image src="/items.webp" alt="A water bottle, a can, a jam jar, a cardboard box, a battery and a banana" width={1475} height={902} className="things" />
          <div className="cards">{MISTAKES.map(([title, text]) => <article key={title} className="card"><h3>{title}</h3><p className="soft">{text}</p></article>)}</div>
          <p style={{ marginTop: 28 }}><Link className="btn" href="/guide">Open the guide</Link></p>
        </div>
      </section>

      <section className="yellow">
        <div className="wrap sec split">
          <h2 className="big">Ten items. No mistakes?</h2>
          <div className="stack"><p>A quick game for the family, or for a class. The hard ones come back until you know them.</p><div className="row"><Link className="btn" href="/play"><Icon name="play" /> Play now</Link></div></div>
        </div>
      </section>

      <section className="white">
        <div className="wrap sec two">
          <article className="card pale stack">
            <h2>For classes</h2>
            <p>Make a team, sort together for a week, and see how much each bin got. No accounts, and no pupils’ names.</p>
            <div className="row" style={{ marginTop: 'auto' }}><Link className="btn" href="/class">Start a challenge</Link></div>
          </article>
          <article className="card dark stack">
            <h2>Your photos stay yours</h2>
            <p>The camera part runs on your device. No photo is sent, and you don’t need an account.</p>
            <p>It isn’t always right. On 686 test photos it had never seen, the right bin came first 90% of the time. When it isn’t sure, it asks you. <Link href="/how-it-works">See the results</Link></p>
            <p className="row"><Icon name="wifi" size={28} /> <strong>Works offline after the first visit, and photos after your first photo</strong></p>
          </article>
        </div>
      </section>

      <footer className="green">
        <div className="wrap">
          <h2 className="giant">Bin it right</h2>
          <div className="row"><button className="btn btn-white" onClick={() => (window.scrollTo({ top: 0, behavior: 'smooth' }), document.querySelector<HTMLInputElement>('.search input')?.focus({ preventScroll: true }))}>Sort something</button><Link className="push" href="/town">My town</Link><Link href="/how-it-works">How it works</Link><Link href="/privacy">Privacy</Link></div>
        </div>
      </footer>
    </>
  )
}
