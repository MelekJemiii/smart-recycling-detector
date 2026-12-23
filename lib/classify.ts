/** One row per item: its id ('' for a picture that shows no item) and the vector of its description. */
export interface Row {
  id: string
  vector: number[]
}
/** The trained part: one line of weights per kind of waste, and the items that each kind can be. */
export interface Head {
  classes: { name: string; items: string[]; weights: number[]; bias: number }[]
  scale: number
  /** How much the trained part decides between the items it knows. */
  trust: number
  /** How strongly it pulls a photo towards those items, when it is sure. */
  pull: number
  shift: number
}
export interface Guess {
  id: string
  share: number
  /** The share from the description alone. Danger is judged on both. */
  described?: number
}

/** How sure the app must be of the bin to answer without asking. See "How good is it" in the README. */
export const SURE = 0.7
/** With this much chance of something dangerous, the app always asks. */
export const RISK = 0.06

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
const softmax = (scores: number[]) => {
  const top = Math.max(...scores)
  const e = scores.map((s) => Math.exp(s - top))
  const total = sum(e)
  return e.map((x) => x / total)
}

/**
 * Compares a picture with the description of every item, then lets the trained part correct the result.
 * The training photos only show ten kinds of waste. For anything else, such as medicine or a phone, the descriptions decide,
 * so that a dangerous item is not forced into an ordinary bin. The shares add up to 1, best first.
 */
export function rank(picture: number[], rows: Row[], head?: Head): Guess[] {
  const size = Math.hypot(...picture)
  const x = picture.map((v) => v / size)
  const dot = (v: number[]) => v.reduce((total, w, i) => total + w * x[i], 0)
  // 100 is the scale the model was trained with.
  const first = softmax(rows.map(({ vector }) => (100 * dot(vector)) / Math.hypot(...vector)))
  let shares = first

  if (head) {
    const trained = softmax(head.classes.map((c) => c.bias + dot(c.weights) / head.scale))
    const group = rows.map(({ id }) => head.classes.findIndex((c) => c.items.includes(id)))
    const described = head.classes.map((_, k) => sum(shares.filter((_, i) => group[i] === k)))
    const inside = sum(described)
    const mixed = softmax(described.map((d, k) => (1 - head.trust) * Math.log(d / (inside + 1e-12) + 1e-4) + head.trust * Math.log(trained[k] + 1e-4)))
    const sure = Math.max(...trained)
    const odds = Math.log(inside + 1e-6) - Math.log(1 - inside + 1e-6) + head.pull * (Math.log(sure) - Math.log(1 - sure + 1e-3)) + head.shift
    const known = 1 / (1 + Math.exp(-odds))
    const outside = 1 - inside + 1e-12
    shares = shares.map((s, i) => (group[i] < 0 ? (s / outside) * (1 - known) : (s / (described[group[i]] + 1e-12)) * mixed[group[i]] * known))
  }
  return rows.map(({ id }, i) => ({ id, share: shares[i], described: first[i] })).sort((a, b) => b.share - a.share)
}

export interface Decision {
  /** 'sure': show the first one. 'ask': let the person choose. 'nothing': no item in the picture. */
  verdict: 'sure' | 'ask' | 'nothing'
  /** Up to five items, best first. */
  ids: string[]
}

/** The bin matters more than the item: "jar or bottle?" does not need a question, both are glass. */
export function decide(guesses: Guess[], kindOf: (id: string) => string, risk = RISK): Decision {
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
  const list = [first, ...items.filter((g) => g !== first)].slice(0, 5)
  const dangers = items.filter((g) => kindOf(g.id) === 'danger').sort((a, b) => (b.described ?? 0) + b.share - (a.described ?? 0) - a.share)
  const danger = dangers[0]
  const risky = kind !== 'danger' && Math.max(kinds.get('danger') ?? 0, sum(dangers.map((g) => g.described ?? 0))) >= risk
  if (risky && danger && !list.includes(danger)) list[4] = danger
  return { verdict: share >= SURE && !risky ? 'sure' : 'ask', ids: list.map((g) => g.id) }
}
