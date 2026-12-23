# Smart Recycling

Take a photo of something you want to throw away and see which bin it goes in. The photo never leaves your device.

![The start page](docs/home.png)
![A cardboard box, recognised from a photo](docs/answer.png)
![My town: colours, rules and collection days](docs/town.png)
![The class challenge](docs/class.png)

## What it does

- **Recognises 62 household items in a photo**, with an AI model (MobileCLIP) that runs in your browser. No key, no upload, no account.
- **Asks when it is not sure.** You get its best guesses, and you choose.
- **Finds items by name**, in English and often in French. For anything else, an AI can answer, and the app says so.
- **Follows your town.** Set its colours and what it takes, such as film or greasy pizza boxes. Every answer, the guide and the game change with it.
- **Knows your collection days.** It shows them on a calendar and makes a file for your phone, which rings at 19:00 the evening before.
- **Finds drop-off points** for batteries, medicine, electronics, clothes, glass and chemicals within 5 km, from OpenStreetMap.
- **Warns about dangerous items** such as vapes, needles and gas canisters, with what to do instead of using a bin.
- **A sorting game** where the items you missed come back next time.
- **A class challenge.** Teams get a point for each real item. There are no accounts: a link carries a score to another device.
- **Works offline** after the first visit, and photos after your first photo.

Everything it remembers stays on your device.

## How good is it?

Measured on 822 photos from the public [TrashNet](https://huggingface.co/datasets/garythung/trashnet) set, 137 from each of its six folders:

| | |
| --- | --- |
| Right bin in first place | 80% |
| Right bin among the five guesses | 98% |
| Photos it answers without asking | 75% |
| Right when it does | 87% |

You can repeat this with `npm run evaluate`; the steps are in `scripts/evaluate.mjs`. TrashNet shows one item on a plain background, so expect less in a messy kitchen.

The 11 MB version of the model looked attractive but was right on under 10% of the photos, so the app uses the 22 MB one.

## Run it

```bash
npm install
npm run dev
```

Everything works without a key. To get AI answers for typed items that are not in the list, copy `.env.example` to `.env.local` and add a free [Groq key](https://console.groq.com/keys), or use any OpenAI-compatible API such as Ollama.

## How it is built

Next.js 16, React 19, TypeScript, Transformers.js, Leaflet, Zod, Vitest.

| File | Role |
| --- | --- |
| `lib/items.ts` | The items, their bins and their rules |
| `lib/town.ts`, `lib/collections.ts` | Town rules and collection days |
| `lib/places.ts` | Drop-off points near you |
| `lib/classify.ts` | From a picture's vector to a bin, a question or "no item" |
| `lib/vision.ts` | The model that runs in the browser |
| `public/sw.js` | Keeps the site working offline |
| `scripts/embed-items.mjs` | Computes the item vectors once, so visitors do not download the text half of the model (`npm run embed`) |

`npm test` runs the tests.

## Limits

- Sorting rules change from town to town. The first settings hold in most of Europe, and your town's guide always wins.
- The map is as good as OpenStreetMap is in your area. Many supermarket battery boxes are not on it.
- The free servers of OpenStreetMap are for light use. A busy site needs its own.
- The reminder comes from your phone's calendar, not from this site.
