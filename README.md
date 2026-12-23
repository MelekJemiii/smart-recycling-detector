# Smart Recycling Detector

**Take a photo of an item, or type its name, and learn which bin it goes in.**

![Result for a glass bottle](docs/result.png)

## Features

- Photo recognition with Google Cloud Vision labels, matched to 8 kinds of waste
- Type an item instead: this works without any API key
- Bin, instructions, tips, and what is not accepted
- History of scans and an impact page

The CO₂, water and energy figures are rough illustrations per item, not measurements. Sorting rules change
from one town to another, so check yours.

## Privacy

The vision API needs a public image address, so a photo is uploaded to imgbb and set to be deleted after
10 minutes. The app does not store the photo or its address.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS, MongoDB (Mongoose), Cloud Vision through RapidAPI, Vitest.

## Run it

You need Node.js 22.

```bash
git clone https://github.com/MelekJemiii/smart-recycling-detector.git
cd smart-recycling-detector
npm install
cp .env.example .env.local   # optional: history, photos and map
npm run dev                  # http://localhost:3000
```

`npm test` runs the unit tests, and `npm run build` makes a production build.
