import { describe, expect, it } from 'vitest'
import { securityHeaders } from '../lib/headers.mjs'
import { isBarcode, itemFor, readProduct } from '../lib/product'

describe('isBarcode', () => {
  it.each(['3017620422003', '96385074', '036000291452'])('accepts %s', (code) => expect(isBarcode(code)).toBe(true))
  it.each(['3017620422004', '123', '12345678901234567', 'abcdefgh'])('refuses %s', (code) => expect(isBarcode(code)).toBe(false))
})

describe('itemFor', () => {
  it.each([
    ['glass', 'jar', 'glass'],
    ['clear-glass', 'bottle', 'glass'],
    ['steel', 'lid', 'metal'],
    ['aluminium', 'can', 'metal'],
    ['cardboard', 'sleeve', 'paper'],
    ['pap-21-non-corrugated-cardboard', 'box', 'paper'],
    ['pet-1-polyethylene-terephthalate', 'bottle', 'plastic'],
    ['pp-5-polypropylene', 'lid', 'plastic'],
    ['plastic', 'film', 'plastic'],
    ['plastic', 'packet', 'general'],
    ['tetra-pak', 'brick', 'plastic'],
    ['wood', 'spoon', 'general'],
  ])('%s %s goes in %s', (material, shape, kind) => expect(itemFor(material, shape)?.kind).toBe(kind))
  it('says so when the material is not known', () => expect(itemFor('', 'lid')).toBeNull())
})

describe('readProduct', () => {
  it('reads both forms of the answer', () => {
    const p = readProduct({ product: { product_name: 'Jam', brands: 'Example, Other', packagings: [{ material: 'en:glass', shape: 'en:jar' }, { material: { id: 'en:steel' }, shape: { id: 'en:lid' } }, { material: 'en:glass', shape: 'en:jar' }, {}] } })!
    expect(p.name).toBe('Jam, Example')
    expect(p.parts.map((x) => [x.name, x.item?.kind])).toEqual([['Jar, glass', 'glass'], ['Lid, steel', 'metal']])
  })
  it('gives null for an unknown product', () => expect(readProduct({ status: 0 })).toBeNull())
})

it('never allows eval on the real site', () => {
  const policy = securityHeaders()[0].value
  expect(policy).not.toContain("'unsafe-eval'")
  expect(policy).toContain("frame-ancestors 'none'")
})
