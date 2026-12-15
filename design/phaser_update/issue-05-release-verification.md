## Objective

Verify that the production artifact delivers the approved Phaser **4.3.0** client alongside the existing Express/EJS game flow. Depends on approval of phase 4 in `design/phaser_update/phaser_npm_update.md`. No deployment, release tag or push is part of this issue.

## Work

- Run `npm ci`, `npm test`, `npm run lint`, `npm run build:race-client` and `npm ls phaser` with the final lockfile. Inspect the tracked bundle and source map for drift and verify the pin and generated version. Update the live build summary in `design/context/project_context_for_ai.md` if it still names Phaser 3.
- Inspect the existing Docker path: `npm ci --omit=dev` plus a copy of the prebuilt bundle. If Docker and disposable MongoDB are available, build and run the production image locally with runtime `MONGODB_URI` and smoke-test through the app's available container network or proxy. If blocked, record the exact limitation; a successful dev server does not establish container parity.
- Verify `/health`, a real eight-entrant `/race`, `POST /race/next` → `/results`, saved placements, next-race flow and the final-race transition. Confirm 4.3.0 is served in the production browser, rather than inferred from the lockfile. Use disposable data only.
- Record the artifact and runtime evidence. Document rollback as a coordinated restoration of the pre-upgrade dependency metadata, compatible source and both generated artifacts.

## Acceptance and approval

- [ ] Clean build and checks pass with the final lockfile. The production `/build/race.bundle.js` response is verified as Phaser 4.3.0, with its matching source map included in the artifact.
- [ ] Results and navigation match the saved outcome in the production smoke test, or the remaining production checks are named with exact host steps and expected results.
- [ ] Host has enough evidence to approve the release candidate. Approval does not itself publish or deploy anything.
