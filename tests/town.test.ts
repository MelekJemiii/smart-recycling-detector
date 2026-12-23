import { describe, expect, it } from 'vitest'
import { comesOn, namesOf, nextUp, toIcs, weeks, type Collection } from '../lib/collections'
import { newGame } from '../lib/game'
import { findItem, ITEMS } from '../lib/items'
import { needFor, showFar, toPlaces } from '../lib/places'
import { cleanTeam, fromCode, toCode, total } from '../lib/teams'
import { inTown, RULES, townItems } from '../lib/town'

describe('town rules', () => {
  it('every rule names real items, and its usual answer is the one in the list', () => {
    for (const r of RULES) for (const id of r.items) expect(ITEMS.find((it) => it.id === id)?.kind, id).toBe(r.usual ? r.yes : r.no)
  })
  it('changes the bin only when the person chose', () => {
    const box = findItem('pizza box')!
    expect(inTown(box, {})).toBe(box)
    expect(inTown(box, { pizza: false }).kind).toBe('general')
    expect(townItems({ pizza: false }).filter((it, i) => it !== ITEMS[i])).toHaveLength(1)
  })
})

describe('collections', () => {
  const yellow: Collection = { id: 'y', kinds: ['plastic', 'metal'], day: '2027-01-05', repeat: 'week' }
  const grey: Collection = { id: 'g', kinds: ['general'], day: '2027-01-07', repeat: 'fortnight' }
  const glass: Collection = { id: 'v', kinds: ['glass'], day: '2027-01-13', repeat: 'month' }
  it('repeats, but never before the first day', () => {
    expect(['2026-12-29', '2027-01-05', '2027-01-12', '2027-01-13'].map((d) => comesOn(yellow, d))).toEqual([false, true, true, false])
    expect(['2027-01-14', '2027-01-21', '2027-03-04'].map((d) => comesOn(grey, d))).toEqual([false, true, true])
    expect(comesOn(glass, '2027-02-13')).toBe(true)
  })
  it('is not moved by the change to summer time', () => expect(comesOn(yellow, '2027-03-30')).toBe(true))
  it('finds the next one', () => {
    expect(nextUp([yellow, grey, glass], '2027-01-06')).toEqual({ day: '2027-01-07', kinds: ['general'] })
    expect(nextUp([], '2027-01-06')).toBeNull()
  })
  it('lays out a month from Monday', () => {
    const jan = weeks('2027-01') // 1 January 2027 is a Friday
    expect(jan[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03'])
    expect(jan.flat().filter(Boolean)).toHaveLength(31)
  })
  it('writes a calendar with an alarm at 19:00 the day before', () => {
    const ics = toIcs([yellow, grey])
    expect(ics).toContain('DTSTART;VALUE=DATE:20270105')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;INTERVAL=2')
    expect(ics).toContain('TRIGGER:-PT5H')
  })
  it('names bins in a sentence', () => expect(namesOf(['plastic', 'metal', 'paper'])).toBe('Plastic, metal and paper'))
})

describe('drop-off places', () => {
  it('sorts by distance and names places without a name', () => {
    const list = toPlaces([{ type: 'node', id: 1, lat: 45.77, lon: 4.84 }, { type: 'way', id: 2, center: { lat: 45.761, lon: 4.84 }, tags: { recycling_type: 'centre' } }, { type: 'node', id: 3 }], { lat: 45.76, lng: 4.84 }, 'batteries')
    expect(list.map((p) => p.name)).toEqual(['Recycling centre', 'Collection point'])
    expect(Math.round(list[0].far)).toBe(111)
  })
  it('sends each dangerous item to the right place', () => expect([needFor('danger', 'medicine'), needFor('danger', 'battery'), needFor('danger', 'oil'), needFor('paper')]).toEqual(['medicine', 'batteries', 'chemicals', null]))
  it('writes short trips in minutes', () => expect([showFar(240), showFar(4000)]).toEqual(['4 min on foot', '4.0 km']))
})

describe('teams', () => {
  const team = { id: 'a1', name: 'Classe 5é', counts: { glass: 3, paper: 4 } }
  it('survives a link', () => expect(fromCode(toCode(team))).toEqual(team))
  it('refuses damaged links and impossible scores', () => {
    expect(fromCode('nonsense!')).toBeNull()
    expect(cleanTeam({ id: '<b>', name: 'x', counts: {} })).toBeNull()
    expect(total(cleanTeam({ id: 'a', name: 'x', counts: { glass: -5, paper: 1.5, food: 2 } })!)).toBe(2)
  })
})

it('hard items come back in the next game', () => {
  const game = newGame(ITEMS, ['battery', 'receipt'])
  expect(game).toHaveLength(10)
  expect(game.map((r) => r.item.id)).toEqual(expect.arrayContaining(['battery', 'receipt']))
})
