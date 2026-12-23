// From a barcode to the bins: what a product's packaging is made of, from the free Open Food Facts database.
import { ITEMS, type Item } from './items'

export interface Part {
  /** Such as "Bottle, clear PET". */
  name: string
  /** The item it is sorted as. Empty when the material is not known. */
  item: Item | null
}
export interface Product {
  name: string
  parts: Part[]
}

type Raw = string | { id?: string; lc_name?: string } | undefined
const idOf = (raw: Raw) => (typeof raw === 'string' ? raw : (raw?.id ?? '')).replace(/^[a-z]{2}:/, '').toLowerCase()
const words = (id: string) => id.replace(/^(\w+)-\d+-/, '').replaceAll('-', ' ').trim()
const byId = (id: string) => ITEMS.find((it) => it.id === id)!

/** The item in our list that a part is sorted as, so that the town's own rules hold for it too. */
export function itemFor(material: string, shape: string): Item | null {
  const is = (test: RegExp) => test.test(material)
  const like = (test: RegExp) => test.test(shape)
  if (is(/tetra|brick|paper-and-(plastic|aluminium)|cardboard-and|composite|c-pap/) || (like(/brick|carton$/) && !is(/glass|metal|plastic/))) return byId('milk-or-juice-carton')
  if (is(/glass/)) return byId('glass-jar')
  if (is(/polystyrene|expanded|foam|\bps\b/) && like(/tray|foam/)) return byId('foam-packaging')
  if (is(/alumin|steel|metal|iron|\btin\b|\bfe\b|\balu\b/)) return byId(like(/foil|film|sheet/) ? 'foil-or-foil-tray' : like(/lid|cap/) ? 'metal-lid-or-cap' : 'food-can')
  if (is(/paper|cardboard|\bpap\b|\bpcb\b/)) return byId('cardboard-box')
  if (is(/wood|cork|bamboo/)) return byId('wooden-board-or-spoon')
  if (is(/plastic|\bpet\b|\bpp\b|\bpe\b|\bpvc\b|hdpe|ldpe|poly/)) {
    if (like(/film|bag|wrap|sachet|packet|sleeve|seal/) || is(/film/)) return byId(like(/packet|wrap|sachet/) ? 'crisp-packet-or-sweet-wrapper' : 'plastic-bag-or-film')
    if (like(/tray|pot|cup|tub|box|dish/)) return byId('yogurt-pot')
    return byId('plastic-bottle')
  }
  return null
}

export function readProduct(data: unknown): Product | null {
  const p = (data as { product?: { product_name?: string; brands?: string; packagings?: { material?: Raw; shape?: Raw }[] } })?.product
  if (!p) return null
  const parts = (Array.isArray(p.packagings) ? p.packagings : []).slice(0, 12).flatMap((one) => {
    const material = idOf(one.material)
    const shape = idOf(one.shape)
    const text = [words(shape), words(material)].filter((w) => w && w !== 'unknown').join(', ')
    if (!text) return []
    return [{ name: (text[0].toUpperCase() + text.slice(1)).slice(0, 80), item: itemFor(material, shape) }]
  })
  const unique = parts.filter((part, i) => parts.findIndex((other) => other.name === part.name) === i)
  return { name: [p.product_name, p.brands?.split(',')[0]].filter(Boolean).join(', ').slice(0, 120) || 'This product', parts: unique }
}

/** Shops print 8, 12 or 13 digits. The last one checks the others, so a misread code is not looked up. */
export function isBarcode(text: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(text)) return false
  const digits = [...text].map(Number)
  const check = digits.pop()!
  const total = digits.reverse().reduce((sum, d, i) => sum + d * (i % 2 ? 1 : 3), 0)
  return (10 - (total % 10)) % 10 === check
}

/** null: the database does not know this code. */
export async function findProduct(code: string): Promise<Product | null> {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=product_name,brands,packagings`, { signal: AbortSignal.timeout(12_000) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Open Food Facts ${res.status}`)
  return readProduct(await res.json())
}


