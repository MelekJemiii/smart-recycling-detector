// Measures photo recognition on TrashNet photos that were never used for training (scripts/test-photos.json).
// 1. Unzip dataset-resized.zip from https://huggingface.co/datasets/garythung/trashnet
// 2. npm run evaluate -- path/to/dataset-resized
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from '@huggingface/transformers'
import { decide, rank } from '../lib/classify.ts'
import { ITEMS } from '../lib/items.ts'

const [folder] = process.argv.slice(2)
if (!folder) {
  console.error('Usage: npm run evaluate -- <dataset folder>')
  process.exit(1)
}
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const EXPECTED = { cardboard: 'paper', glass: 'glass', metal: 'metal', paper: 'paper', plastic: 'plastic', trash: 'general' }
const rows = read('../lib/item-vectors.json')
const head = read('../lib/photo-head.json')
const photos = read('./test-photos.json').trashnet
const kinds = Object.fromEntries(ITEMS.map((it) => [it.id, it.kind]))
const processor = await AutoProcessor.from_pretrained('Xenova/mobileclip_s0')
const model = await CLIPVisionModelWithProjection.from_pretrained('Xenova/mobileclip_s0', { dtype: 'fp16' })

const all = []
for (const [name, kind] of Object.entries(EXPECTED)) {
  const results = []
  for (const photo of photos.filter((p) => p.startsWith(`${name}/`))) {
    const { image_embeds } = await model(await processor(await RawImage.read(join(folder, photo))))
    const { verdict, ids } = decide(rank(image_embeds.tolist()[0], rows, head), (id) => kinds[id])
    results.push({ first: kinds[ids[0]] === kind, listed: ids.some((id) => kinds[id] === kind), sure: verdict === 'sure' })
  }
  all.push(...results)
  report(name, results)
}
report('all', all)

function report(name, r) {
  const share = (list, test) => `${Math.round((100 * list.filter(test).length) / list.length)}%`
  const sure = r.filter((x) => x.sure)
  console.log(`${name}: ${r.length} photos, right bin first ${share(r, (x) => x.first)}, in the five guesses ${share(r, (x) => x.listed)}, answers without asking ${share(r, (x) => x.sure)}, right when it does ${share(sure, (x) => x.first)}`)
}
