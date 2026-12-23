// Measures photo recognition on the public TrashNet pictures (2,527 photos).
// 1. Unzip dataset-resized.zip from https://huggingface.co/datasets/garythung/trashnet
// 2. npm run evaluate -- path/to/dataset-resized 100      (photos per folder)
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from '@huggingface/transformers'
import { decide, rank } from '../lib/classify.ts'
import { ITEMS } from '../lib/items.ts'

const [folder, count = '100'] = process.argv.slice(2)
if (!folder) {
  console.error('Usage: npm run evaluate -- <dataset folder> [photos per class]')
  process.exit(1)
}
const EXPECTED = { cardboard: 'paper', glass: 'glass', metal: 'metal', paper: 'paper', plastic: 'plastic', trash: 'general' }
const rows = JSON.parse(readFileSync(new URL('../lib/item-vectors.json', import.meta.url), 'utf8'))
const kinds = Object.fromEntries(ITEMS.map((it) => [it.id, it.kind]))
const processor = await AutoProcessor.from_pretrained('Xenova/mobileclip_s0')
const model = await CLIPVisionModelWithProjection.from_pretrained('Xenova/mobileclip_s0', { dtype: 'fp16' })

const all = []
for (const [name, kind] of Object.entries(EXPECTED)) {
  const files = readdirSync(join(folder, name)).filter((f) => f.endsWith('.jpg')).sort()
  const size = Math.min(+count, files.length)
  const results = []
  for (let i = 0; i < size; i++) {
    const image = await RawImage.read(join(folder, name, files[Math.floor((i * files.length) / size)]))
    const { image_embeds } = await model(await processor(image))
    const { verdict, ids } = decide(rank(image_embeds.tolist()[0], rows), (id) => kinds[id])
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
