import { KINDS, ITEMS, type Item, type Kind } from './items'

export interface Round {
  item: Item
  /** Four bins, in the usual order, with the right one among them. */
  choices: Kind[]
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Items that went wrong before come back first, at most six of them. */
export function newGame(items: Item[] = ITEMS, hard: string[] = [], rounds = 10, random: () => number = Math.random): Round[] {
  const again = shuffle(items.filter((it) => hard.includes(it.id)), random).slice(0, 6)
  const others = shuffle(items.filter((it) => !again.includes(it)), random)
  return shuffle([...again, ...others.slice(0, rounds - again.length)], random).map((item) => {
    const wrong = shuffle(KINDS.filter((k) => k !== item.kind), random).slice(0, 3)
    return { item, choices: KINDS.filter((k) => k === item.kind || wrong.includes(k)) }
  })
}
