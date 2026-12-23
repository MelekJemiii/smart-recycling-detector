// Step 1 of the training: turns photos into vectors. See train-photos.py for step 2.
// node scripts/embed-photos.mjs <folder with one subfolder per kind> > photos.jsonl
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from '@huggingface/transformers'

const [folder] = process.argv.slice(2)
const processor = await AutoProcessor.from_pretrained('Xenova/mobileclip_s0')
const model = await CLIPVisionModelWithProjection.from_pretrained('Xenova/mobileclip_s0', { dtype: 'fp16' })
for (const kind of readdirSync(folder)) {
  for (const file of readdirSync(join(folder, kind)).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
    try {
      const { image_embeds } = await model(await processor((await RawImage.read(join(folder, kind, file))).rgb()))
      console.log(JSON.stringify({ photo: `${kind}/${file}`, kind, vector: image_embeds.tolist()[0].map((x) => +x.toFixed(5)) }))
    } catch {
      console.error('skipped', file)
    }
  }
}
