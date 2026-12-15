## Objective

Upgrade the bundled client from Phaser **3.90.0** to exactly **4.3.0** and preserve the winner spin. Depends on approval of phase 2 in `design/phaser_update/phaser_npm_update.md`.

## Work

- Use Node 24.22.1 and npm 11.19.1. Run `npm install --save-dev --save-exact phaser@4.3.0`. Review both package files for unrelated churn; keep Phaser a dev dependency and retain the existing default root imports and esbuild command.
- In `src/race/scenes/RaceScene.js` `startWinnerSequence()`, change both references to `Phaser.Math.PI2` to `Phaser.Math.TAU`, the documented 4.3.0 full-turn constant. Keep the rest of the winner logic, including the 1.5 s tween, center/scale target and −12° final angle. Keep `Math.PI / 2` for the head-up artwork.
- Keep `Phaser.AUTO`, the scale settings and default SDF behavior for the first target build. Run `npm run build:race-client` and include the tracked bundle **and** source map.

## Acceptance and approval

- [ ] `npm ls phaser` resolves exactly 4.3.0; install, build, lint and tests pass.
- [ ] A normal eight-entrant race serves the new bundle, preloads, transitions BootScene → RaceScene, and starts. `UIScene` remains registered and idle.
- [ ] A browser run shows the correct winner triggering at third place's scheduled finish and rotating through at least one full turn before landing at −12°. Check the rotation at multiple frames, not just its wrapped final value. Winner motion stays finite; replay still resets the race.
- [ ] Host is given a real race URL and steps to confirm the visible spin if the agent could not show browser evidence. Save renderer/version and any remaining parity checks for phase 4.
