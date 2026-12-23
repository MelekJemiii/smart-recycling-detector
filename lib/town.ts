// What changes from town to town: colours, and a few items that not every town takes.
import { ITEMS, KIND_INFO, type Item, type Kind } from './items'

export type Colors = Partial<Record<Kind, string>>

/** The usual colours in a country. Some towns still use others. */
export const PRESETS: { name: string; colors: Colors }[] = [
  { name: 'France', colors: { plastic: '#f7b900', metal: '#f7b900', paper: '#f7b900', glass: '#067d46', food: '#8a4d2a', general: '#5f676b' } },
  { name: 'Spain', colors: { plastic: '#f7b900', metal: '#f7b900', paper: '#1f5be0', glass: '#067d46', food: '#8a4d2a', general: '#5f676b' } },
  { name: 'Germany', colors: { plastic: '#f7b900', metal: '#f7b900', paper: '#1f5be0', glass: '#067d46', food: '#8a4d2a', general: '#33383a' } },
]

export interface Rule {
  id: string
  label: string
  items: string[]
  yes: Kind
  no: Kind
  /** What most towns do. */
  usual: boolean
}
export const RULES: Rule[] = [
  { id: 'trays', label: 'Plastic pots, trays and cups are recycled', items: ['yogurt-pot', 'plastic-tray-or-box', 'plastic-cup'], yes: 'plastic', no: 'general', usual: true },
  { id: 'film', label: 'Plastic bags and film are recycled', items: ['plastic-bag-or-film'], yes: 'plastic', no: 'general', usual: true },
  { id: 'wrappers', label: 'Crisp packets and wrappers are recycled', items: ['crisp-packet-or-sweet-wrapper'], yes: 'plastic', no: 'general', usual: false },
  { id: 'foam', label: 'Foam packaging is recycled', items: ['foam-packaging'], yes: 'plastic', no: 'general', usual: false },
  { id: 'pizza', label: 'Greasy pizza boxes go with paper', items: ['greasy-pizza-box'], yes: 'paper', no: 'general', usual: true },
  { id: 'cartons', label: 'Milk cartons go with paper', items: ['milk-or-juice-carton'], yes: 'paper', no: 'plastic', usual: false },
  { id: 'tissues', label: 'Tissues go in the food bin', items: ['tissue-or-paper-towel'], yes: 'food', no: 'general', usual: false },
]
export type Choices = Record<string, boolean>

/** The item as this town sorts it. Items without a rule stay as they are. */
export function inTown<T extends Item>(item: T, choices: Choices): T {
  const rule = RULES.find((r) => r.items.includes(item.id))
  if (!rule || !(rule.id in choices)) return item
  return { ...item, kind: choices[rule.id] ? rule.yes : rule.no, note: 'This is the rule you set for your town.', only: false }
}
export const townItems = (choices: Choices): Item[] => ITEMS.map((it) => inTown(it, choices))
export const colorOf = (kind: Kind, colors: Colors) => colors[kind] ?? KIND_INFO[kind].color
