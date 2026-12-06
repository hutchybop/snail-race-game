# Phase 5 Snail Size Tuning (Pilot)

Use this quick guide when tuning pilot snail size/readability by eye.

## File to edit

- `src/race/scenes/RaceScene.js`

## Main size controls

At the top of the file:

```js
const SNAIL_WIDTH_TO_LANE_RATIO = 1.6;
const SNAIL_SCALE_MIN = 0.12;
const SNAIL_SCALE_MAX = 1.0;
```

- `SNAIL_WIDTH_TO_LANE_RATIO` = main size knob
  - bigger value => bigger snails
  - smaller value => smaller snails
- `SNAIL_SCALE_MIN` = floor on very tight courses
- `SNAIL_SCALE_MAX` = cap on very wide courses

Suggested trial values:
- conservative: `1.2`
- medium: `1.4`
- large: `1.6`

## Orientation control

```js
const SNAIL_ART_FORWARD_OFFSET_RAD = Math.PI / 2;
```

If snails face the wrong direction, this is the value to change.

## Number readability controls

In `layoutSnailMarkers()`:

```js
const labelOffsetY = -(renderedWidth * 0.08);
const labelFontSize = clamp(renderedWidth * 0.22, 8, 14);
entry.label?.setStroke("#ffffff", clamp(renderedWidth * 0.06, 2, 3));
```

- Increase `0.22` for bigger numbers
- Adjust `0.08` to move number up/down on shell plate
- Increase stroke clamp max for stronger contrast

## Rebuild and test

From project root:

```bash
npm run build:race-client
npm run dev
```

Then review race with pilot snails forced:

- `http://localhost:3010/race?pilotSnails=1`

Hard refresh after tweaks (`Cmd + Shift + R`).

## Faster dev loop (recommended)

Terminal A:

```bash
npm run dev:race-client
```

Terminal B:

```bash
npm run dev
```

Now save file changes and refresh browser; client bundle rebuilds automatically.
