# Phase 5 — Release verification

Candidate: `dee587d` on `phaser_update`, for [issue #14](https://github.com/hutchybop/snail-race-game/issues/14). The owner closed [issue #13](https://github.com/hutchybop/snail-race-game/issues/13) as completed. This phase uses the [Phase 4 evidence](browser-parity.md) and its unchanged Phaser 3 baseline; it did not rerun the Safari, physical keyboard, tab visibility, or audible-output checks listed there.

## Clean build and artifact identity

On macOS, with Node **24.22.1** and npm **11.19.1**, ran the following in a fresh `git archive HEAD` extraction:

| Check | Result |
|---|---|
| `npm ci --no-audit` | Installed 164 packages from the lockfile. npm warned about esbuild's install script not being covered by `allowScripts`; the build succeeded with the platform binary. |
| `npm test` | 70 passed, including the fixed eight-lane timelines for 20/30/50 s and rejection of unsupported counts. |
| `npm run lint` | Exit 0. |
| `npm ls phaser` | `phaser@4.3.0`. Both the manifest and lockfile pin it as a dev dependency. |
| `npm run build:race-client` | The generated bundle and map matched the tracked copies byte-for-byte (`cmp`). |

Both files returned HTTP 200 from the production-mode Express app and matched the fresh build:

| HTTP path | Bytes | SHA-256 |
|---|---:|---|
| `/build/race.bundle.js` | 6,557,273 | `b976249217e570b35ee811206492625c097409cdca6a2e9b654b0f86f4c77903` |
| `/build/race.bundle.js.map` | 12,622,847 | `f746c33afb24c0c0e742d48a51eff6aa69b66bd6a847358863933f3771c1514a` |

The bundle identifies `VERSION: "4.3.0"` and links to `race.bundle.js.map`. The source map embeds the matching Phaser 4.3.0 ESM source.

## Production-mode smoke

The Dockerfile uses Node 24.22.1 / npm 11.19.1, sets `NODE_ENV=production`, runs `npm ci --omit=dev`, and copies the prebuilt files in `public/build/`. Neither file is excluded by `.dockerignore`. The release workflow targets `linux/amd64`. The Docker CLI was unavailable (`command not found`) on the verification Mac, so no image build, container health check, or port forwarding was exercised.

The local substitute used a separate copy of the tracked runtime files, `NODE_ENV=production npm ci --omit=dev --no-audit` (85 packages; Phaser and esbuild both absent), and `NODE_ENV=production HOST=127.0.0.1 PORT=30106 MONGODB_URI='mongodb://127.0.0.1:37125/releaseSmoke?replicaSet=phaserRelease' npm start`. MongoDB 8.0.17 ran in a new loopback-only single-member replica set, seeded with all four `npm run seed:*` commands individually. No application or data from another environment was used.

- **Node HTTP checks:** `/health` returned `{"status":"ok"}`. Both artifact responses matched the local bytes. Races 3–10 had identical JSON after reload, used all three payload durations, and carried eight entrants and placements. Each race's order matched both the saved MongoDB result and Results. `POST /race/next` returned `302 /results`, and `POST /results/next` returned `302 /betting` through race 9. Skipping scheduled auctions led to `/race`.
- **macOS Chromium 152.0.7977.167, WebGL (`2`):** a cache-bypassed reload of race 1 preserved the entire payload. The page loaded one canvas with eight racers and only `RaceScene` active. Chromium logged `Phaser v4.3.0 (WebGL | Web Audio)`; a cache-bypassed browser fetch of the script used by the page returned HTTP 200, the same bundle hash above, and the 4.3.0 version constant. No warnings, errors, or failed requests in that race sample.
- **Browser navigation:** the Medium race froze at **27,433 ms** (third-place trigger **27,430 ms**, final finish **30,000 ms**) and displayed the saved winner, **Usain Slime**. Move On displayed all eight in payload order, with no canvas. Next Race opened Betting for race 2. That Long race loaded eight racers and Move On at clock `0` showed its eight saved placements in order. On race 10 Results, activating Finish Game opened `/finished` with “All 10 races are complete.” A final MongoDB read confirmed `currentStage` and `status` were both `finished`, with eight stored placements per race. Later `/race`, `/results` and `/betting` requests redirected to `/finished`.

## My approval testing

The remaining check is against the actual Linux image. Use a Docker-enabled machine with a local Docker daemon and a clean copy of this candidate. All database writes below are to a new disposable MongoDB container on its own Docker network.

1. **Build the release image and start a disposable replica set.** From the repository root, run:

   ```sh
   smoke_dir=$(mktemp -d)
   smoke_name="snail-release-$(basename "$smoke_dir" | tr '[:upper:].' '[:lower:]-')"
   docker build --platform linux/amd64 --iidfile "$smoke_dir/image-id" .
   smoke_image=$(cat "$smoke_dir/image-id")
   docker network create "$smoke_name"
   docker run -d --rm --name "$smoke_name-db" --network "$smoke_name" \
     --network-alias mongo mongo:8.0.17 mongod --replSet smoke --bind_ip_all
   ```

   Run `docker exec "$smoke_name-db" mongosh --quiet --eval 'db.adminCommand({ping:1}).ok'` until it prints `1`. Then initialize the replica set and check for a writable primary (`true`; repeat the second command if it is still electing):

   ```sh
   docker exec "$smoke_name-db" mongosh --quiet --eval \
     'rs.initiate({_id:"smoke",members:[{_id:0,host:"mongo:27017"}]})'
   docker exec "$smoke_name-db" mongosh --quiet --eval 'db.hello().isWritablePrimary'
   ```

2. **Seed and run that image.** Use the same terminal:

   ```sh
   smoke_uri='mongodb://mongo:27017/releaseSmoke?replicaSet=smoke'
   docker run --rm --network "$smoke_name" -e MONGODB_URI="$smoke_uri" \
     "$smoke_image" sh -ec 'npm run seed:snails && npm run seed:snail-race-numbers && npm run seed:courses && npm run seed:conditions'
   docker run -d --rm --name "$smoke_name-app" --network "$smoke_name" \
     -p 127.0.0.1:30106:3010 -e MONGODB_URI="$smoke_uri" "$smoke_image"
   ```

   After startup, `curl -fsS http://127.0.0.1:30106/health` must return `{"status":"ok"}` and `docker inspect --format '{{.State.Health.Status}}' "$smoke_name-app"` must eventually return `healthy`. Both comparisons below must exit 0:

   ```sh
   curl -fsS http://127.0.0.1:30106/build/race.bundle.js | cmp - public/build/race.bundle.js
   curl -fsS http://127.0.0.1:30106/build/race.bundle.js.map | cmp - public/build/race.bundle.js.map
   ```

3. **Play one race and verify the saved result.** In desktop Chrome with DevTools open, go to `http://127.0.0.1:30106/`. Keep **Medium** auction frequency and click **Start New Game**, then **Continue** on Betting and **Skip Auction** if offered. At `http://127.0.0.1:30106/race`, hard reload and wait for the track. Pass if Network shows `/build/race.bundle.js` loading successfully and Console logs `Phaser v4.3.0`; there should be one canvas and eight racers. To record the expected order and cutoff, run in Console:

   ```js
   const payload = JSON.parse(document.querySelector("#animation-payload").textContent);
   console.table(payload.outcome.placements.map(({ place, snailName, finishAtMs }) => ({
     place, snailName, finishAtMs
   })));
   ```

   Reload again: the eight names, order, and times must stay the same. Click **Play** and wait for the winner sequence. Normal motion must stop at the third-place scheduled finish, with later racers still on the track; the winner pill must name the first row. Click **Move On**: `http://127.0.0.1:30106/results` must show all eight rows in the same order. Click **Next Race**: `http://127.0.0.1:30106/betting` must show race 2.

4. **Verify skipping and the final transition.** For races 2–10, use **Continue**, **Skip Auction** if offered, and **Move On** without playing. On race 10 `/race`, run the same Console probe before moving on. Pass if race 10 Results matches all eight saved rows and **Finish Game** opens `http://127.0.0.1:30106/finished` with “All 10 races are complete.” Then stop the two disposable containers and remove their network:

   ```sh
   docker stop "$smoke_name-app" "$smoke_name-db"
   docker network rm "$smoke_name"
   ```

## Rollback

If a later release needs to roll back Phaser, use the compatible Phaser 3.90.0 state at `ad3ecc9` (Phase 2, with the eight-entrant contract). Restore `package.json`, `package-lock.json`, the pre-upgrade `src/race/scenes/RaceScene.js` (both rotation references), and **both** `public/build/race.bundle.js` and `public/build/race.bundle.js.map` together. Re-run the clean install, build comparison, and production smoke against the rollback candidate before approval. A lockfile-only rollback would still serve the Phaser 4 bundle.
