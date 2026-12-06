# Design Notes

Simple working notes for this project. Add to this file as needed.

## Local Run Commands

- Dev server (nodemon, preferred): `npx nodemon app.js`
- Dev server (Node watch mode): `npm run dev`
- Normal start: `npm start`

## Phaser Build Commands

Phaser race code is bundled from `src/race/` to `public/build/race.bundle.js`.

- Build once: `npm run build:race-client`
- Watch + rebuild on changes: `npm run dev:race-client`

## Phaser Payload Contract

- Formal backend/frontend race payload schema: `design/core-design/animation_payload_contract.md`

## Recommended Workflow

- If you only changed backend/EJS: run `npx nodemon app.js` only.
- If you changed Phaser files in `src/race/`: run both:
  1. `npx nodemon app.js`
  2. `npm run dev:race-client`
