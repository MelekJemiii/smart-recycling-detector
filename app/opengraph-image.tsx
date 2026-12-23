import { ImageResponse } from 'next/og'

export const alt = 'Smart Recycling: which bin?'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const BINS = [['Plastic', '#f7b900', '#10231a'], ['Paper', '#1f5be0', '#fff'], ['Glass', '#067d46', '#fff'], ['Food', '#8a4d2a', '#fff'], ['General', '#33383a', '#fff']]

/** The picture that appears when someone shares a link to the site. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', background: '#bfe6f7', color: '#10231a', paddingTop: 44 }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>Smart Recycling</div>
        <div style={{ fontSize: 206, letterSpacing: -12, lineHeight: 0.9, fontWeight: 700 }}>Which bin?</div>
        <div style={{ fontSize: 36 }}>Take a photo, or scan the barcode</div>
        <div style={{ display: 'flex', gap: 22 }}>
          {BINS.map(([name, color, ink]) => (
            <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ display: 'flex', width: 206, height: 28, borderRadius: 14, background: color }} />
              <div style={{ display: 'flex', width: 186, height: 142, marginTop: 6, background: color, color: ink, fontSize: 36, fontWeight: 700, alignItems: 'center', justifyContent: 'center' }}>{name}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size
  )
}
