import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import { ITEMS } from '@/lib/items'

export const metadata: Metadata = { title: 'How it works', description: 'How the photo model was trained, how often it is right, and what it does when it is not sure.' }

const RESULTS = [
  ['Waste, in all kinds of photos', 1340, 79, 94],
  ['One item on a plain background', 686, 79, 91],
  ['120 everyday objects, from the web', 1223, 72, 81],
] as const

/** Photos from TrashNet (MIT) that were kept out of the training, with the answers of the model. */
const SEEN: [string, string, 'sure' | 'asks', boolean][] = [
  ['Cardboard box', 'Paper', 'sure', true],
  ['Glass jar', 'Glass', 'sure', true],
  ['Foil or foil tray', 'Metal', 'sure', true],
  ['Plastic bottle', 'Plastic', 'sure', true],
  ['Metal lid or cap', 'Metal', 'sure', true],
  ['Tissue or paper towel', 'General waste', 'sure', true],
  ['Glass jar', 'Glass', 'asks', false],
  ['Glass jar', 'Glass', 'sure', false],
]

export default function Page() {
  return (
    <>
      <TopBar />
      <main>
        <section className="wrap page">
          <h1>It learned from real rubbish</h1>
          <p className="lead" style={{ maxWidth: '44em' }}>A small AI model on your device turns your photo into numbers. It compares them with {ITEMS.length} items, then a part we trained on 16,138 waste photos corrects the result.</p>
        </section>
        <section className="white">
          <div className="wrap sec">
            <div className="split"><h2 className="big">Right bin, first try</h2><p>Measured on photos that were kept out of the training.</p></div>
            <dl className="bars">
              {RESULTS.map(([name, photos, before, now]) => (
                <div key={name}>
                  <dt>{name}, {photos.toLocaleString('en')} photos</dt>
                  <dd><span className="track"><i style={{ width: `${before}%` }} /></span><span>{before}% before</span></dd>
                  <dd className="now"><span className="track"><i style={{ width: `${now}%` }} /></span><strong>{now}% now</strong></dd>
                </div>
              ))}
            </dl>
            <p className="soft" style={{ marginTop: 28, maxWidth: '46em' }}>The third set also helped us choose how much the trained part counts, so its number is a little kind. The hardest group is general waste: right first in only 53% of 34 photos.</p>
          </div>
        </section>
        <section className="sky">
          <div className="wrap sec">
            <div className="split"><h2 className="big">What it saw</h2><p>Eight photos from the test, with its first answer. The last two are mistakes.</p></div>
            <ul className="seen">
              {SEEN.map(([item, bin, how, right], i) => (
                <li key={i} data-right={right}>
                  <Image src={`/seen/${i + 1}.webp`} alt="" width={420} height={315} />
                  <div><strong>{bin}</strong><span>{item}</span><span>{right ? 'Right, and sure' : how === 'asks' ? 'Wrong. It is plastic, but it asked first' : 'Wrong. It is plastic, and it did not ask'}</span></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="red">
          <div className="wrap sec split">
            <h2 className="big">When it isn’t sure, it asks</h2>
            <div className="stack">
              <p>On the plain photos it answered 72% by itself, and was right in 96% of those. For the others you choose from five guesses.</p>
              <p>A battery in the wrong bin can start a fire. If anything dangerous is possible, it always asks. In our test, that failed for one of 254 photos: the empty cardboard box of a medicine, which it sent to paper. A test is not a promise.</p>
            </div>
          </div>
        </section>
        <section className="sky">
          <div className="wrap sec">
            <h2 className="big" style={{ marginBottom: 40 }}>Four ways to ask</h2>
            <div className="cards">
              {[['Take a photo', 'It is read on your device and never sent.'], ['Hold up the camera', 'The live view names what it sees while you move it.'], ['Scan the barcode', 'The jar goes in one bin and its lid in another. The parts come from Open Food Facts.'], ['Type it', 'In English, and often in French.']].map(([title, text]) => <article key={title} className="card"><h3>{title}</h3><p className="soft">{text}</p></article>)}
            </div>
            <p style={{ marginTop: 28 }}><Link className="btn" href="/">Sort something</Link></p>
          </div>
        </section>
      </main>
    </>
  )
}
