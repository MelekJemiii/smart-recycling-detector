import type { Metadata } from 'next'
import TopBar from '@/components/TopBar'

export const metadata: Metadata = { title: 'Privacy' }

export default function Page() {
  return (
    <>
      <TopBar />
      <main className="wrap page">
        <article className="card stack" style={{ maxWidth: 820 }}>
          <h1>Your photos stay yours</h1>
          <h2>Photos</h2>
          <p>The AI that looks at your photo runs in your browser. The photo is not sent or saved. The first time, your browser downloads the model (22 MB) from Hugging Face.</p>
          <h2>What the app remembers</h2>
          <p>Your colours, rules, collection days, sorted items and teams are kept on this device only. If you clear the data of your browser, they are gone.</p>
          <h2>What leaves your device</h2>
          <p>On the drop-off map, your position or town goes to OpenStreetMap, to find places near you.</p>
          <p>When you scan a barcode, the number goes to Open Food Facts, a free database, to find what the packaging is made of. The live camera picture stays on your device, like a photo.</p>
          <p>If you type an item that is not in our list, its name can go to an AI service. Nothing else goes with it.</p>
          <p>When you send a team’s score, the whole score is in the link. We do not keep a copy.</p>
        </article>
      </main>
    </>
  )
}
