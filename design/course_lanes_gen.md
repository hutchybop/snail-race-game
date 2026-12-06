# Course Lane Generation Method (Replicable)

This is the exact method used to generate `lanes.json` from a manually clicked inner lane.

## 1) Capture stable canvas coordinates in Chrome DevTools

Open the race page, open DevTools Console, and paste this:

```js
(() => {
  const TARGET_W = 1536;
  const TARGET_H = 1024;

  const canvas = document.querySelector("canvas");
  if (!canvas) return console.error("No canvas found.");

  if (window.trackPicker?.destroy) window.trackPicker.destroy();

  const overlay = document.createElement("canvas");
  overlay.style.position = "fixed";
  overlay.style.zIndex = "999999";
  overlay.style.pointerEvents = "auto";
  overlay.style.cursor = "crosshair";
  overlay.style.left = "0px";
  overlay.style.top = "0px";
  document.body.appendChild(overlay);

  const ctx = overlay.getContext("2d");
  const points = [];

  function syncOverlayToCanvas() {
    const r = canvas.getBoundingClientRect();
    overlay.width = Math.round(r.width);
    overlay.height = Math.round(r.height);
    overlay.style.left = `${r.left}px`;
    overlay.style.top = `${r.top}px`;
    redraw();
  }

  function mapClick(e) {
    const r = canvas.getBoundingClientRect();
    const cssX = e.clientX - r.left;
    const cssY = e.clientY - r.top;

    const canvasX = cssX * (canvas.width / r.width);
    const canvasY = cssY * (canvas.height / r.height);

    const x = canvasX * (TARGET_W / canvas.width);
    const y = canvasY * (TARGET_H / canvas.height);

    return {
      x: +x.toFixed(2),
      y: +y.toFixed(2),
      px: +cssX.toFixed(2),
      py: +cssY.toFixed(2)
    };
  }

  function drawPoint(p, i) {
    ctx.beginPath();
    ctx.arc(p.px, p.py, 4, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "black";
    ctx.stroke();

    ctx.font = "12px monospace";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "black";
    ctx.strokeText(String(i + 1), p.px + 8, p.py - 8);
    ctx.fillStyle = "white";
    ctx.fillText(String(i + 1), p.px + 8, p.py - 8);
  }

  function redraw() {
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    if (points.length > 1) {
      ctx.beginPath();
      ctx.moveTo(points[0].px, points[0].py);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].px, points[i].py);
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    points.forEach((p, i) => drawPoint(p, i));
  }

  overlay.addEventListener("click", (e) => {
    const p = mapClick(e);
    points.push(p);
    redraw();
    console.log(`[${points.length}] x:${p.x}, y:${p.y}`);
  });

  overlay.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    points.pop();
    redraw();
    console.log(`Undo. Points: ${points.length}`);
  });

  window.addEventListener("resize", syncOverlayToCanvas);

  window.trackPicker = {
    points,
    print() {
      console.log(JSON.stringify(points.map(({ x, y }) => ({ x, y })), null, 2));
    },
    copy() {
      const txt = JSON.stringify(points.map(({ x, y }) => ({ x, y })), null, 2);
      copy(txt);
      console.log("Copied points JSON.");
    },
    clear() {
      points.length = 0;
      redraw();
      console.log("Cleared.");
    },
    destroy() {
      window.removeEventListener("resize", syncOverlayToCanvas);
      overlay.remove();
      delete window.trackPicker;
      console.log("Removed.");
    }
  };

  syncOverlayToCanvas();
  console.log("Ready. Left click = add, right click = undo.");
  console.log("trackPicker.print() / trackPicker.copy() / trackPicker.clear() / trackPicker.destroy()");
})();
```

## 2) Clicking contract (important)

For each track:

1. Click the **inner lane** around the full loop (clockwise).
2. The **second-to-last** point must be the **finish point** on the inner lane.
3. The **last** point is a helper point at the same finish x/y line for full track width (used to derive lane spacing).

Then run:

```js
trackPicker.copy()
```

Paste that JSON into your AI/coding workflow.

## 3) Generation method used

Given captured points:

- `finishInner = points[points.length - 2]`
- `finishOuterHelper = points[points.length - 1]`
- `rawInner = points.slice(0, -1)`

Then:

1. Rotate inner points so the finish point is first.
2. Smooth closed curve with Catmull-Rom interpolation.
3. Resample to uniform arc length (220 points).
4. Compute lane normal vectors along the curve.
5. Lane spacing = `distance(finishInner, finishOuterHelper) / 8`.
6. Generate 8 lanes by normal offsets:
   - lane 8 = inner lane
   - lane 1 = outer lane
7. Set:
   - `finishLine` from inner finish to outer helper finish
   - `startLine` parallel to finish line, moved slightly forward along lap (~40 px path distance)

## 4) Output expectations

- `lanes`: 8 lanes
- each lane: same number of points (220 in this method)
- consistent adjacent lane spacing
- coordinates in canonical bounds space (`1536 x 1024`)

## 5) Reuse prompt template for another AI

Use this prompt with your new captured points:

```md
I have captured inner-lane points for a track.

Rules:
- second-to-last point is finish on inner lane
- last point is width helper for finish line and lane spacing
- generate lanes 1..8 where lane 8 is inner and lane 1 is outer
- keep bounds at 1536x1024
- smooth and resample centerline uniformly
- use lane spacing = distance(last, second-to-last)/8
- set finishLine from inner finish to width helper
- set startLine parallel to finish line and slightly forward along the lap

Please update:
public/assets/race/tracks/<COURSE_SLUG>/<CONDITION_SLUG>/lanes.json

Here are the points:
<PASTE JSON HERE>
```

---

## 6) Temporary forced track selection for lane-authoring sessions

To avoid cycling through random races, a temporary local-only override has been added in `controllers/home.js`.

### What was changed

- Added optional env vars read during race snapshot creation:
  - `FORCE_COURSE_NAME` (exact course name from DB)
  - `FORCE_WEATHER` (numeric weather value)
  - `FORCE_OBSTACLE` (numeric obstacle value)
- These overrides are only active when `NODE_ENV !== "production"`.
- If vars are missing/invalid, normal random selection is used.

### How to use

1. Start server with one of the commands below.
2. Start a **new game** so a new race snapshot is created with forced values.
3. Map lanes for that shown variant.

### Condition numeric map (used in commands)

- `dry-flat` = `FORCE_WEATHER=2 FORCE_OBSTACLE=10`
- `rain-puddles` = `FORCE_WEATHER=6 FORCE_OBSTACLE=2`
- `windy-uneven` = `FORCE_WEATHER=9 FORCE_OBSTACLE=5`
- `dry-loose` = `FORCE_WEATHER=3 FORCE_OBSTACLE=8`
- `windy-puddles` = `FORCE_WEATHER=8 FORCE_OBSTACLE=3`
- `rain-uneven` = `FORCE_WEATHER=5 FORCE_OBSTACLE=6`

### Exact commands (all 36 variants)

#### Sunbaked Patio Sprint

```bash
FORCE_COURSE_NAME="Sunbaked Patio Sprint" FORCE_WEATHER=2 FORCE_OBSTACLE=10 npm run dev
FORCE_COURSE_NAME="Sunbaked Patio Sprint" FORCE_WEATHER=6 FORCE_OBSTACLE=2 npm run dev
FORCE_COURSE_NAME="Sunbaked Patio Sprint" FORCE_WEATHER=9 FORCE_OBSTACLE=5 npm run dev
FORCE_COURSE_NAME="Sunbaked Patio Sprint" FORCE_WEATHER=3 FORCE_OBSTACLE=8 npm run dev
FORCE_COURSE_NAME="Sunbaked Patio Sprint" FORCE_WEATHER=8 FORCE_OBSTACLE=3 npm run dev
FORCE_COURSE_NAME="Sunbaked Patio Sprint" FORCE_WEATHER=5 FORCE_OBSTACLE=6 npm run dev
```

#### Clover Meadow Dash

```bash
FORCE_COURSE_NAME="Clover Meadow Dash" FORCE_WEATHER=2 FORCE_OBSTACLE=10 npm run dev
FORCE_COURSE_NAME="Clover Meadow Dash" FORCE_WEATHER=6 FORCE_OBSTACLE=2 npm run dev
FORCE_COURSE_NAME="Clover Meadow Dash" FORCE_WEATHER=9 FORCE_OBSTACLE=5 npm run dev
FORCE_COURSE_NAME="Clover Meadow Dash" FORCE_WEATHER=3 FORCE_OBSTACLE=8 npm run dev
FORCE_COURSE_NAME="Clover Meadow Dash" FORCE_WEATHER=8 FORCE_OBSTACLE=3 npm run dev
FORCE_COURSE_NAME="Clover Meadow Dash" FORCE_WEATHER=5 FORCE_OBSTACLE=6 npm run dev
```

#### Mossy Garden Switchbacks

```bash
FORCE_COURSE_NAME="Mossy Garden Switchbacks" FORCE_WEATHER=2 FORCE_OBSTACLE=10 npm run dev
FORCE_COURSE_NAME="Mossy Garden Switchbacks" FORCE_WEATHER=6 FORCE_OBSTACLE=2 npm run dev
FORCE_COURSE_NAME="Mossy Garden Switchbacks" FORCE_WEATHER=9 FORCE_OBSTACLE=5 npm run dev
FORCE_COURSE_NAME="Mossy Garden Switchbacks" FORCE_WEATHER=3 FORCE_OBSTACLE=8 npm run dev
FORCE_COURSE_NAME="Mossy Garden Switchbacks" FORCE_WEATHER=8 FORCE_OBSTACLE=3 npm run dev
FORCE_COURSE_NAME="Mossy Garden Switchbacks" FORCE_WEATHER=5 FORCE_OBSTACLE=6 npm run dev
```

#### Damp Compost Circuit

```bash
FORCE_COURSE_NAME="Damp Compost Circuit" FORCE_WEATHER=2 FORCE_OBSTACLE=10 npm run dev
FORCE_COURSE_NAME="Damp Compost Circuit" FORCE_WEATHER=6 FORCE_OBSTACLE=2 npm run dev
FORCE_COURSE_NAME="Damp Compost Circuit" FORCE_WEATHER=9 FORCE_OBSTACLE=5 npm run dev
FORCE_COURSE_NAME="Damp Compost Circuit" FORCE_WEATHER=3 FORCE_OBSTACLE=8 npm run dev
FORCE_COURSE_NAME="Damp Compost Circuit" FORCE_WEATHER=8 FORCE_OBSTACLE=3 npm run dev
FORCE_COURSE_NAME="Damp Compost Circuit" FORCE_WEATHER=5 FORCE_OBSTACLE=6 npm run dev
```

#### Swamp Hollow Bog

```bash
FORCE_COURSE_NAME="Swamp Hollow Bog" FORCE_WEATHER=2 FORCE_OBSTACLE=10 npm run dev
FORCE_COURSE_NAME="Swamp Hollow Bog" FORCE_WEATHER=6 FORCE_OBSTACLE=2 npm run dev
FORCE_COURSE_NAME="Swamp Hollow Bog" FORCE_WEATHER=9 FORCE_OBSTACLE=5 npm run dev
FORCE_COURSE_NAME="Swamp Hollow Bog" FORCE_WEATHER=3 FORCE_OBSTACLE=8 npm run dev
FORCE_COURSE_NAME="Swamp Hollow Bog" FORCE_WEATHER=8 FORCE_OBSTACLE=3 npm run dev
FORCE_COURSE_NAME="Swamp Hollow Bog" FORCE_WEATHER=5 FORCE_OBSTACLE=6 npm run dev
```

#### Terracotta Hairpin Loop

```bash
FORCE_COURSE_NAME="Terracotta Hairpin Loop" FORCE_WEATHER=2 FORCE_OBSTACLE=10 npm run dev
FORCE_COURSE_NAME="Terracotta Hairpin Loop" FORCE_WEATHER=6 FORCE_OBSTACLE=2 npm run dev
FORCE_COURSE_NAME="Terracotta Hairpin Loop" FORCE_WEATHER=9 FORCE_OBSTACLE=5 npm run dev
FORCE_COURSE_NAME="Terracotta Hairpin Loop" FORCE_WEATHER=3 FORCE_OBSTACLE=8 npm run dev
FORCE_COURSE_NAME="Terracotta Hairpin Loop" FORCE_WEATHER=8 FORCE_OBSTACLE=3 npm run dev
FORCE_COURSE_NAME="Terracotta Hairpin Loop" FORCE_WEATHER=5 FORCE_OBSTACLE=6 npm run dev
```

---

## 7) After lane work is complete: how to revert

You have two options:

1. **No-code revert (recommended for now):** stop using force vars and run normally.
   - Example:
   ```bash
   npm run dev
   ```
   This immediately returns to random course/condition selection.

2. **Full code revert:** remove the temporary override logic from `controllers/home.js`.
   - If using git:
   ```bash
   git restore controllers/home.js
   ```
   - Or manually delete:
     - `getOptionalNumericEnv` helper
     - `FORCE_*` env reads
     - forced selection branches inside `createRaceSnapshot`
