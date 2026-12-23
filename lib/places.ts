// Drop-off points from OpenStreetMap. The browser asks its public servers directly.
export interface Point {
  lat: number
  lng: number
}
export interface Place extends Point {
  id: string
  name: string
  /** Metres, in a straight line. */
  far: number
}

export const NEEDS = {
  batteries: { name: 'Batteries', find: ['nwr["recycling:batteries"="yes"]', 'nwr["amenity"="recycling"]["recycling_type"="centre"]'], other: 'Supermarkets and electronics shops usually have a box near the entrance, even when it is not on the map.' },
  medicine: { name: 'Medicine', find: ['nwr["amenity"="pharmacy"]'], other: 'Not every pharmacy takes medicine back in every country. Ask before you go.' },
  electronics: { name: 'Electronics', find: ['nwr["recycling:electrical_items"="yes"]', 'nwr["recycling:small_electrical_appliances"="yes"]', 'nwr["recycling:electrical_appliances"="yes"]', 'nwr["amenity"="recycling"]["recycling_type"="centre"]'], other: 'In the EU, a shop that sells you a new device takes back the old one.' },
  clothes: { name: 'Clothes', find: ['nwr["recycling:clothes"="yes"]'], other: 'Charity shops often take clean clothes too.' },
  glass: { name: 'Glass', find: ['nwr["recycling:glass"="yes"]', 'nwr["recycling:glass_bottles"="yes"]'], other: '' },
  chemicals: { name: 'Paint, oil and chemicals', find: ['nwr["amenity"="recycling"]["recycling_type"="centre"]'], other: 'Look at the opening hours of the centre before you go.' },
} as const
export type Need = keyof typeof NEEDS
export const isNeed = (v: unknown): v is Need => typeof v === 'string' && Object.hasOwn(NEEDS, v)

/** Which kind of place an item needs, when it does not go in a bin at home. */
export function needFor(kind: string, id = ''): Need | null {
  if (['medicine', 'medicine-bottle-or-pack', 'cream-or-ointment', 'needle-or-syringe'].includes(id)) return 'medicine'
  if (['battery', 'power-bank', 'vape-or-e-cigarette'].includes(id)) return 'batteries'
  return kind === 'danger' ? 'chemicals' : kind === 'electronics' ? 'electronics' : kind === 'clothes' ? 'clothes' : null
}

const rad = (d: number) => (d * Math.PI) / 180
export function distance(a: Point, b: Point): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 12_742_000 * Math.asin(Math.sqrt(h))
}
/** Walking, at 80 metres a minute, on streets that are 30% longer than a straight line. */
export const showFar = (metres: number) => {
  const min = Math.max(1, Math.round((metres * 1.3) / 80))
  return min <= 30 ? `${min} min on foot` : `${(metres / 1000).toFixed(1)} km`
}

type Element = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }

export function toPlaces(elements: Element[], from: Point, need: Need): Place[] {
  return elements
    .flatMap((e) => {
      const lat = e.lat ?? e.center?.lat
      const lng = e.lon ?? e.center?.lon
      if (lat === undefined || lng === undefined) return []
      const t = e.tags ?? {}
      const name = t.name || t.operator || (need === 'medicine' ? 'Pharmacy' : t.recycling_type === 'centre' ? 'Recycling centre' : 'Collection point')
      return [{ id: `${e.type}/${e.id}`, name, lat, lng, far: distance(from, { lat, lng }) }]
    })
    .sort((a, b) => a.far - b.far)
    .slice(0, 25)
}

export async function placesNear(from: Point, need: Need): Promise<Place[]> {
  const around = `(around:5000,${from.lat.toFixed(4)},${from.lng.toFixed(4)})`
  const query = `[out:json][timeout:20];(${NEEDS[need].find.map((f) => `${f}${around};`).join('')});out center 80;`
  const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: query }), signal: AbortSignal.timeout(25_000) })
  if (!res.ok) throw new Error(`Overpass ${res.status}`)
  return toPlaces((await res.json()).elements ?? [], from, need)
}

export async function findTown(name: string): Promise<Point | null> {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`Nominatim ${res.status}`)
  const [hit] = await res.json()
  return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null
}
