import { describe, expect, it } from 'vitest'
import { decide, rank } from '../lib/classify'
import { inkOn } from '../lib/color'
import { newGame } from '../lib/game'
import vectors from '../lib/item-vectors.json'
import { findItem, ITEMS, stepsFor, suggest } from '../lib/items'

describe('findItem', () => {
  it.each([
    ['Glass bottle', 'glass'], // not plastic, although "bottle" alone is
    ['bottle', 'plastic'],
    ['Crushed soda cans', 'metal'],
    ['AA batteries', 'danger'],
    ['cardboard boxes', 'paper'],
    ['old mobile phone', 'electronics'],
    ['drinking glass', 'general'],
    ['wine glasses', 'general'],
    ['Épluchures', 'food'], // French, with an accent
    ['vape', 'danger'],
  ])('%s: %s', (text, kind) => expect(findItem(text)?.kind).toBe(kind))
  it.each(['Toucan', '', 'violin'])('does not guess for "%s"', (text) => expect(findItem(text)).toBeNull())
  it('finds every item by its own name', () => {
    for (const it of ITEMS) expect(findItem(it.name)?.id).toBe(it.id)
  })
  it('suggests from the first letters', () => expect(suggest('egg').map((i) => i.name)).toEqual(expect.arrayContaining(['Egg box', 'Egg shell'])))
})

it('dangerous items only show their own rule', () => {
  const steps = stepsFor(findItem('battery')!)
  expect(steps).toHaveLength(1)
  expect(steps[0]).toMatch(/fire/)
})

describe('photo decision', () => {
  const kinds: Record<string, string> = { jar: 'glass', bottle: 'glass', cup: 'general' }
  const kindOf = (id: string) => kinds[id]
  it('ranks by closeness', () => expect(rank([1, 0], [{ id: 'a', vector: [0, 5] }, { id: 'b', vector: [9, 1] }])[0].id).toBe('b'))
  it('adds up items that share a bin', () =>
    expect(decide([{ id: 'cup', share: 0.28 }, { id: 'jar', share: 0.26 + 0.12 }, { id: 'bottle', share: 0.34 }].sort((a, b) => b.share - a.share), kindOf)).toMatchObject({ verdict: 'sure', ids: ['jar', 'bottle', 'cup'] }))
  it('asks when two bins are close', () => expect(decide([{ id: 'cup', share: 0.5 }, { id: 'jar', share: 0.5 }], kindOf).verdict).toBe('ask'))
  it('says when there is no item', () => expect(decide([{ id: '', share: 0.9 }, { id: 'jar', share: 0.1 }], kindOf)).toEqual({ verdict: 'nothing', ids: [] }))
  it('has a vector for every item', () => {
    // If this fails, run: npm run embed
    expect(new Set(vectors.map((v) => v.id).filter(Boolean))).toEqual(new Set(ITEMS.filter((it) => it.photo).map((it) => it.id)))
  })
})

it('chooses readable text', () => expect([inkOn('#f7b900'), inkOn('#33383a'), inkOn('#1f5be0'), inkOn('#067d46')]).toEqual(['#000000', '#ffffff', '#ffffff', '#ffffff']))

it('every game round has four bins with the right one', () => {
  const game = newGame()
  expect(new Set(game.map((r) => r.item.id)).size).toBe(10)
  for (const { item, choices } of game) {
    expect(new Set(choices).size).toBe(4)
    expect(choices).toContain(item.kind)
  }
})
