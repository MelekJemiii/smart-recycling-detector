/** One row per item: its id ('' for a picture that shows no item) and the vector of its description. */
export interface Row {
  id: string
  vector: number[]
}
export interface Guess {
  id: string
  share: number
}

/** How sure the app must be of the bin to answer without asking. See "How good is it" in the README. */
export const SURE = 0.7

/** Compares a picture with every item. The shares add up to 1, best first. */
export function rank(picture: number[], rows: Row[]): Guess[] {
  const size = Math.hypot(...picture)
  const scores = rows.map(({ vector }) => vector.reduce((sum, x, i) => sum + x * picture[i], 0) / (size * Math.hypot(...vector)))
  const top = Math.max(...scores)
  const weights = scores.map((s) => Math.exp((s - top) * 100)) // 100 is the scale the model was trained with
  const total = weights.reduce((a, b) => a + b, 0)
  return rows.map(({ id }, i) => ({ id, share: weights[i] / total })).sort((a, b) => b.share - a.share)
}

export interface Decision {
  /** 'sure': show the first one. 'ask': let the person choose. 'nothing': no item in the picture. */
  verdict: 'sure' | 'ask' | 'nothing'
  /** Up to five items, best first. */
  ids: string[]
}

/** The bin matters more than the item: "jar or bottle?" does not need a question, both are glass. */
export function decide(guesses: Guess[], kindOf: (id: string) => string): Decision {
  const kinds = new Map<string, number>()
  for (const { id, share } of guesses) {
    const kind = id ? kindOf(id) : ''
    kinds.set(kind, (kinds.get(kind) ?? 0) + share)
  }
  const [kind, share] = [...kinds].sort((a, b) => b[1] - a[1])[0]
  const items = guesses.filter((g) => g.id)
  if (!kind && share >= SURE) return { verdict: 'nothing', ids: [] }
  // The first item of the winning bin comes first, even when one item elsewhere scores higher.
  const first = items.find((g) => kindOf(g.id) === kind) ?? items[0]
  const ids = [first, ...items.filter((g) => g !== first)].slice(0, 5).map((g) => g.id)
  return { verdict: share >= SURE ? 'sure' : 'ask', ids }
}
