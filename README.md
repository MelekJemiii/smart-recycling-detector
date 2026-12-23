# Smart Recycling

Take a photo of something you want to throw away and see which bin it goes in. The photo never leaves your device.

![Home page with the row of bins](docs/home.png)
![A cardboard box, recognised from a photo](docs/answer.png)
![The app asks when it is not sure](docs/ask.png)

## What it does

- **Recognises 62 household items in a photo**, with an AI model (MobileCLIP) that runs in your browser. No key, no upload, no account.
- **Asks when it is not sure.** Instead of a wrong answer, you get its five best guesses.
- **Finds items by name**, in English and often in French. For anything else, an AI can answer, and the app says so.
- **Warns about dangerous items** such as batteries, vapes, needles and gas canisters, with what to do instead of using a bin.
- **A sorting game** with ten items, and the ones you missed at the end.
- **Your own bin colours**, because every town has different ones.

Your list of sorted items is saved on your device only.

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

Next.js 16, React 19, TypeScript, Transformers.js, Zod, Vitest.

| File | Role |
| --- | --- |
| `lib/items.ts` | The items, their bins and their rules |
| `lib/classify.ts` | From a picture's vector to a bin, a question or "no item" |
| `lib/vision.ts` | The model that runs in the browser |
| `scripts/embed-items.mjs` | Computes the item vectors once, so visitors do not download the text half of the model (`npm run embed`) |

`npm test` runs the tests.

## Limits

Sorting rules change from town to town. The rules here hold in most of Europe, and your town's guide always wins.
