// Turns the item names into vectors once, so that visitors only download the picture half of the model.
// Run it again after a change to lib/items.ts: npm run embed
import { writeFileSync } from 'node:fs'
import { AutoTokenizer, CLIPTextModelWithProjection } from '@huggingface/transformers'
import { ITEMS, NOT_ITEMS } from '../lib/items.ts'

const MODEL = 'Xenova/mobileclip_s0'
const TEMPLATES = ['a photo of X.', 'X in the trash.', 'a close-up photo of X on a white background.']

const tokenizer = await AutoTokenizer.from_pretrained(MODEL)
const model = await CLIPTextModelWithProjection.from_pretrained(MODEL, { dtype: 'fp32' })
const unit = (v) => {
  const length = Math.hypot(...v)
  return v.map((x) => x / length)
}

const entries = [...ITEMS.filter((it) => it.photo).map((it) => [it.id, it.photo]), ...NOT_ITEMS.map((text) => ['', text])]
const rows = []
for (const [id, text] of entries) {
  const inputs = tokenizer(TEMPLATES.map((t) => t.replace('X', text)), { padding: 'max_length', truncation: true })
  const { text_embeds } = await model(inputs)
  const vectors = text_embeds.tolist().map(unit)
  const mean = unit(vectors[0].map((_, i) => vectors.reduce((sum, v) => sum + v[i], 0)))
  rows.push({ id, vector: mean.map((x) => Math.round(x * 2000)) }) // whole numbers: a third of the size, same ranking
}
writeFileSync(new URL('../lib/item-vectors.json', import.meta.url), JSON.stringify(rows))
console.log(`${rows.length} vectors written`)
