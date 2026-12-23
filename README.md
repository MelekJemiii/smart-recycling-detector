# Smart Recycling

Take a photo of something you want to throw away and see which bin it goes in. The photo never leaves your device.

![The start page](docs/home.png)
![A cardboard box, recognised from a photo](docs/answer.png)
![A barcode, sorted part by part (example product)](docs/barcode.png)
![A barcode, sorted part by part (example product)](docs/barcode.png)
![My town: colours, rules and collection days](docs/town.png)
![The class challenge](docs/class.png)

## What it does

- **Recognises 86 household items in a photo**, with an AI model (MobileCLIP, plus a small part trained on waste photos) that runs in your browser. No key, no upload, no account.
- **Asks when it is not sure.** You get its best guesses, and you choose.
- **Live camera.** It names what it sees while you move the item.
- **Reads barcodes.** The jar goes in one bin and its lid in another. The parts come from [Open Food Facts](https://world.openfoodfacts.org).
- **Finds items by name**, in English and often in French. For anything else, an AI can answer, and the app says so.
- **Follows your town.** Set its colours and what it takes, such as film or greasy pizza boxes. Every answer, the guide and the game change with it.
- **Knows your collection days.** It shows them on a calendar and makes a file for your phone, which rings at 19:00 the evening before. The start page also says which bin goes out tonight.
- **Finds drop-off points** for batteries, medicine, electronics, clothes, glass and chemicals within 5 km, from OpenStreetMap.
- **Warns about dangerous items** such as vapes, needles and gas canisters, with what to do instead of using a bin.
- **A sorting game** where the items you missed come back next time.
- **A class challenge.** Teams get a point for each real item. There are no accounts: a link carries a score to another device.
- **Works offline** after the first visit, and photos after your first photo.

Everything it remembers stays on your device.

## How good is it?

Right bin in first place, on photos that were kept out of the training:

| Test photos | First version | Now |
| --- | --- | --- |
| 1,340 waste photos of all kinds | 79% | 94% |
| 686 photos of one item on a plain background ([TrashNet](https://huggingface.co/datasets/garythung/trashnet)) | 79% | 91% |
| 1,223 web photos of 120 everyday objects | 72% | 81% |

- On TrashNet it answers 72% of the photos without asking, and is right in 96% of those. The right bin is almost always in the five guesses.
- If anything dangerous is possible, it always asks. Of 254 photos of dangerous items, one got an ordinary bin without a question: the empty cardboard box of a medicine.
- The hardest group is general waste: 53% of 34 photos.
- The third set also helped to choose how much the trained part counts, so its number is a little kind.

![The results page](docs/how.png)

**The training.** `scripts/embed-photos.mjs` turns photos into vectors, and `scripts/train-photos.py` trains a small classifier on them (17 KB). It learned from 16,138 photos: [Garbage Classification](https://huggingface.co/datasets/omasteam/waste-garbage-management-dataset) and TrashNet (both MIT), and [recycling-dataset](https://huggingface.co/datasets/viola77data/recycling-dataset) (Apache 2.0). We also tried a small neural network, two looks at each photo, and a model twice as big. None gained more than about one point, so the download stays at 22 MB. Copies of test photos are removed from the training. `npm run evaluate` repeats the TrashNet test; the steps are in the file.

The 11 MB version of the model looked attractive but was right on under 10% of the photos, so the app uses the 22 MB one.

## Run it

```bash
npm install
npm run dev
```

Everything works without a key. To get AI answers for typed items that are not in the list, copy `.env.example` to `.env.local` and add a free [Groq key](https://console.groq.com/keys), or use any OpenAI-compatible API such as Ollama.

## How it is built

Next.js 16, React 19, TypeScript, Transformers.js, ZXing, Leaflet, Zod, Vitest.

| File | Role |
| --- | --- |
| `lib/items.ts` | The items, their bins and their rules |
| `lib/town.ts`, `lib/collections.ts` | Town rules and collection days |
| `lib/places.ts` | Drop-off points near you |
| `lib/classify.ts` | From a picture's vector to a bin, a question or "no item" |
| `lib/photo-head.json` | The trained part |
| `lib/product.ts` | From a barcode to the bins |
| `lib/headers.mjs` | Security headers: what a page may load, and who may use the camera |
| `lib/vision.ts` | The model that runs in the browser |
| `public/sw.js` | Keeps the site working offline |
| `scripts/embed-items.mjs` | Computes the item vectors once, so visitors do not download the text half of the model (`npm run embed`) |

`npm test` runs the tests.

## Limits

- Sorting rules change from town to town. The first settings hold in most of Europe, and your town's guide always wins.
- Barcodes work for products whose packaging a volunteer has described. Many are not.
- The map is as good as OpenStreetMap is in your area. Many supermarket battery boxes are not on it.
- The free servers of OpenStreetMap are for light use. A busy site needs its own.
- The reminder comes from your phone's calendar, not from this site.
