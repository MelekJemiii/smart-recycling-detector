'use client'
// Recognises an item in a photo with an AI model that runs in the browser. The photo is not sent anywhere.
import { decide, rank, type Decision, type Row } from './classify'
import { ITEMS } from './items'

const MODEL = 'Xenova/mobileclip_s0'
const load = async (onProgress: (percent: number) => void) => {
  const { AutoProcessor, CLIPVisionModelWithProjection, env } = await import('@huggingface/transformers')
  env.allowLocalModels = false
  env.backends.onnx.wasm!.wasmPaths = '/ort/'
  const [processor, model, rows] = await Promise.all([
    AutoProcessor.from_pretrained(MODEL),
    // 22 MB, kept by the browser after the first time. The 11 MB version (q8) is broken: it guesses at random.
    CLIPVisionModelWithProjection.from_pretrained(MODEL, {
      dtype: 'fp16',
      progress_callback: (p) => p.status === 'progress' && p.file.endsWith('.onnx') && onProgress(Math.round(p.progress)),
    }),
    import('./item-vectors.json').then((m) => m.default as Row[]),
  ])
  return { processor, model, rows }
}
let ready: ReturnType<typeof load> | undefined

export async function recognise(photo: Blob, onProgress: (percent: number) => void): Promise<Decision> {
  ready ??= load(onProgress)
  ready.catch(() => (ready = undefined)) // so that the person can try again
  const { processor, model, rows } = await ready
  const { RawImage } = await import('@huggingface/transformers')
  const { image_embeds } = await model(await processor(await RawImage.fromBlob(photo)))
  const kinds = new Map(ITEMS.map((it) => [it.id, it.kind as string]))
  return decide(rank(image_embeds.tolist()[0], rows), (id) => kinds.get(id) ?? '')
}
