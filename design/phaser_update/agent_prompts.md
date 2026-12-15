# Prompts for implementation sessions

Start a fresh context for each phase. Paste the common block **and one** phase block below. If the issue has been posted, append its URL. For phases 2–5, append the previous phase's approval, fixture/evidence references and any known baseline quirks. The local drafts contain the complete scope even without GitHub access.

## Common block

```text
Work in hutchybop/snail-race-game on the existing phaser_update branch. Read AGENTS.md, design/context/project_context_for_ai.md, docs/ARCHITECTURE_REFERENCE.md, and design/phaser_update/phaser_npm_update.md. Read the named local issue draft and any GitHub issue URL I provide. Implement only that phase. Preserve my work and don't switch/create branches, push, deploy, publish a tag, or change a shared database. Use the previous phase's approved baseline/evidence where applicable. If an approval or required fixture is missing, identify what is missing and complete any independent checks you can.

Preserve server-authoritative placements and the current 20/30/50-second payloads. Normal animation stops when the third-place scheduled finish triggers the winner sequence; it must not wait for all eight. Each valid race renders exactly eight entrants after phase 2. Other counts use the existing fallback and aren't playable test cases. Keep authored art/lane geometry and current server integration.

Run all authorized checks you can yourself, using disposable data if needed. At the end report: (1) outcome and changed files; (2) automated and browser checks actually run with command/renderer and result; (3) deviations or checks still unverified; (4) “My approval testing” with either “None — all required checks are evidenced” or numbered actions I must perform with exact setup/URL, input, expected result and pass criterion; and (5) whether the phase is ready for approval or blocked. Do not call a check passed if it could not be run. Stop after the named phase and wait for approval before the next one.
```

## Phase 1 — Capture the Phaser 3 baseline

```text
Implement design/phaser_update/issue-01-phaser-3-baseline.md. Keep Phaser 3.90.0 and do not change production code. Capture or make reproducible the eight-entrant inputs and visual checkpoints, including the third-place celebration trigger. Give me the exact browser checklist still needed to agree the baseline on my Mac, or say no additional testing is required if the baseline is fully evidenced.
```

## Phase 2 — Enforce exactly eight entrants

```text
Implement design/phaser_update/issue-02-exactly-eight-entrants.md. Keep Phaser 3.90.0. Change the client validator, contract docs, focused tests and generated outputs. Verify valid eight-entrant playback and the fallback for an invalid count without changing planner behavior or rewriting snapshots. If I need to verify either path, include exactly how to reproduce it without altering my real game data.
```

## Phase 3 — Upgrade to Phaser 4.3.0

```text
Implement design/phaser_update/issue-03-upgrade-phaser-430.md. Pin Phaser 4.3.0 exactly, replace both removed PI2 references in the winner sequence, and rebuild both tracked browser artifacts. Keep other config and APIs as documented. Verify that a real eight-entrant race serves the new version and that the winner rotates through a full turn before landing. Tell me exactly what browser steps remain for my approval if you cannot show that evidence.
```

## Phase 4 — Browser and playback parity

```text
Implement design/phaser_update/issue-04-browser-parity.md. Compare to the approved Phaser 3 baseline and run the plan's desktop/browser matrix. Test WebGL, Canvas, resize, audio/focus, eight-entrant controls and all distance timings. Separate baseline quirks from migrations and make only evidence-backed parity fixes. Give me the short Mac checklist required for visual/audio sign-off, identifying checks you already completed.
```

## Phase 5 — Production artifact

```text
Implement design/phaser_update/issue-05-release-verification.md. Verify a fresh lockfile install/build and, if available, the local Docker/production artifact with a disposable DB. Prove what Phaser version the production page serves and that the persisted outcome/navigation still work. Do not deploy or tag. Give me any exact manual production smoke steps necessary before I approve this release candidate.
```
