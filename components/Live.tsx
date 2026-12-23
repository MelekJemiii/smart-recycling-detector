'use client'
import { useEffect, useRef, useState } from 'react'
import { inkOn } from '@/lib/color'
import { KIND_INFO, type Item } from '@/lib/items'
import { isBarcode } from '@/lib/product'
import { useMemory } from '@/lib/store'
import { colorOf, townItems } from '@/lib/town'
import Icon from './Icon'

interface LiveProps {
  onClose: () => void
  onCode: (code: string) => void
  onPhoto: (file: File) => void
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The live camera: it reads barcodes, and says what it thinks it sees. Nothing is recorded or sent. */
export default function Live({ onClose, onCode, onPhoto }: LiveProps) {
  const { colors, choices } = useMemory()
  const video = useRef<HTMLVideoElement>(null)
  const code = useRef(onCode)
  const [guess, setGuess] = useState<Item | null>(null)
  const [hint, setHint] = useState('Starting the camera…')
  const [failed, setFailed] = useState(false)

  const snap = (size: number) => {
    const from = video.current
    if (!from?.videoWidth) return null
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, size / Math.max(from.videoWidth, from.videoHeight))
    canvas.width = from.videoWidth * scale
    canvas.height = from.videoHeight * scale
    canvas.getContext('2d')!.drawImage(from, 0, 0, canvas.width, canvas.height)
    return canvas
  }
  const take = () => snap(1280)?.toBlob((blob) => blob && onPhoto(new File([blob], 'photo.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9)

  useEffect(() => {
    code.current = onCode
  })

  useEffect(() => {
    let on = true
    let stream: MediaStream | undefined
    const byId = new Map(townItems(choices).map((it) => [it.id, it]))

    const readCodes = async () => {
      const { BarcodeFormat, BinaryBitmap, DecodeHintType, HTMLCanvasElementLuminanceSource, HybridBinarizer, MultiFormatReader } = await import('@zxing/library')
      const reader = new MultiFormatReader()
      reader.setHints(new Map([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A]]]))
      while (on) {
        await wait(220)
        const canvas = snap(960)
        if (!canvas || !on) continue
        try {
          const text = reader.decode(new BinaryBitmap(new HybridBinarizer(new HTMLCanvasElementLuminanceSource(canvas)))).getText()
          if (isBarcode(text)) return code.current(text)
        } catch {} // no barcode in this picture
      }
    }
    const readItems = async () => {
      const { recognise } = await import('@/lib/vision')
      let last = ''
      while (on) {
        await wait(500)
        const blob = await new Promise<Blob | null>((done) => {
          const canvas = snap(480)
          if (canvas) canvas.toBlob(done, 'image/jpeg', 0.85)
          else done(null)
        })
        if (!blob || !on) continue
        const { verdict, ids } = await recognise(blob, (p) => on && setHint(p < 100 ? `Getting the model ready, ${p}%. Barcodes already work.` : 'Hold it still'), (id) => byId.get(id)?.kind ?? '')
        if (!on) return
        const id = verdict === 'sure' ? ids[0] : ''
        // Two pictures in a row must agree, so that the name does not flicker.
        if (id === last) setGuess(byId.get(id) ?? null)
        last = id
        setHint(verdict === 'nothing' ? 'Show it one item, or a barcode' : verdict === 'ask' ? 'Not sure yet. Turn it, or take the photo and choose' : 'Hold it still')
      }
    }

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } })
      } catch {
        setFailed(true)
        return setHint('The camera cannot be used. Allow it in your browser, or go back and choose a photo.')
      }
      if (!on || !video.current) return stream.getTracks().forEach((t) => t.stop())
      video.current.srcObject = stream
      await video.current.play().catch(() => {})
      setHint('Show it one item, or a barcode')
      readCodes().catch(console.error)
      readItems().catch(() => on && setHint('Only barcodes work now: the photo model could not be loaded'))
    }
    start()
    return () => {
      on = false
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [choices])

  const color = guess ? colorOf(guess.kind, colors) : '#10231a'
  return (
    <main className="live">
      <h1 className="sr">Live camera</h1>
      <video ref={video} muted playsInline aria-label="What your camera sees" />
      <button className="btn btn-white live-close" onClick={onClose}><Icon name="x" /> Close</button>
      <div className="live-foot" style={{ '--bin': color, '--on': inkOn(color) } as React.CSSProperties}>
        <div role="status">
          {guess ? <><strong>{KIND_INFO[guess.kind].name}</strong><span>{guess.name}</span></> : <span>{hint}</span>}
        </div>
        {!failed && <button className="btn" onClick={take}><Icon name="cam" /> Take the photo</button>}
      </div>
    </main>
  )
}
