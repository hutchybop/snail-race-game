# Project Docs Quick Reference

Quick command and document reference for this repository.

## Local run commands

- Dev server (Node watch mode): `npm run dev`
- Normal start: `npm start`
- Optional nodemon flow: `npx nodemon app.js`

## Phaser build commands

Phaser race code is bundled from `src/race/` to `public/build/race.bundle.js`.

- Build once: `npm run build:race-client`
- Watch + rebuild on changes: `npm run dev:race-client`

## Phaser Payload Contract

- Formal backend/frontend race payload schema: `design/core-design/animation_payload_contract.md`

## Race tuning helpers

- Outcome tuning (server): `config/race-outcome-tuning.js`
- Motion tuning (client): `src/race/config/motion-tuning.js`
- Bulk race simulation:
  - `node utils/snail-odds-place.js <number_of_races>`
  - Logs to `utils/snail-odds-place.log`

## Recommended workflow

- If you only changed backend/EJS: run `npm run dev` only.
- If you changed Phaser files in `src/race/`: run both:
  1. `npm run dev`
  2. `npm run dev:race-client`
