# Phaser upgrade issue drafts and handoff

Start with [the implementation plan](phaser_npm_update.md), then use the [agent prompts](agent_prompts.md) one phase at a time. The five upgrade issue bodies are ready to post in order. Each later phase depends on approval of the previous phase; approval does not authorize deployment. The separate [race-client defects follow-up](issue-post-upgrade-race-defects.md) starts after Phase 5 is approved.

## Post the issues with GitHub CLI

Run from the repository root in an environment that can reach `api.github.com`. If `gh auth status --hostname github.com` fails, reauthenticate with `gh auth login --hostname github.com`. Check for matching issues before posting; `gh issue create` is not idempotent.

```sh
gh auth status --hostname github.com
gh issue list --repo hutchybop/snail-race-game --state all --search 'Phaser upgrade in:title'

gh issue create --repo hutchybop/snail-race-game \
  --title 'Phaser upgrade 1/5: Capture the 3.90.0 race baseline' \
  --body-file design/phaser_update/issue-01-phaser-3-baseline.md
gh issue create --repo hutchybop/snail-race-game \
  --title 'Phaser upgrade 2/5: Enforce exactly eight race entrants' \
  --body-file design/phaser_update/issue-02-exactly-eight-entrants.md
gh issue create --repo hutchybop/snail-race-game \
  --title 'Phaser upgrade 3/5: Pin Phaser 4.3.0 and restore the winner spin' \
  --body-file design/phaser_update/issue-03-upgrade-phaser-430.md
gh issue create --repo hutchybop/snail-race-game \
  --title 'Phaser upgrade 4/5: Verify browser and playback parity' \
  --body-file design/phaser_update/issue-04-browser-parity.md
gh issue create --repo hutchybop/snail-race-game \
  --title 'Phaser upgrade 5/5: Verify the production artifact' \
  --body-file design/phaser_update/issue-05-release-verification.md
```

Record the URLs printed by `gh` and use them with the corresponding agent prompts. If a command fails partway through posting, check the list before rerunning any creation command.
