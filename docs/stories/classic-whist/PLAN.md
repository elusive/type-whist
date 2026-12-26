# Story plan: finish type-whist as a classic whist game

Status: approved (grilled 2026-12-22). Decisions below are settled; do not re-litigate
without a reason.

## Scope & rules

Source of truth: `CONTEXT.md` and `docs/rules/classic-whist.md`.

1. **Definition of done**: a fully playable browser game — human at South vs 3 computer
   players; full loop of deal → trump card → 13 tricks → score → next deal; first team
   to **7 points** wins; runs via the existing `yarn start` / `yarn build`.
2. **No honours.** Score is trick points only (one point per trick above six). The
   honours and revoke sections of `docs/rules/classic-whist.md` are marked
   "not implemented" — illegal plays are prevented instead (see 3).
3. **Illegal plays are impossible.** The engine defines the set of legal cards
   (follow suit if able); the human's illegal cards are dimmed/unclickable; computer
   players always play legally. No revoke logic.
4. **Random first dealer** per game; the deal passes left after each deal.

## Architecture

5. **Pure engine + thin store.** Framework-agnostic game core (deck, deal, trump,
   legal-move validation, trick resolution, scoring, deal rotation, AI) with no
   MobX/React imports. `GameStore` becomes a thin MobX wrapper owning the engine;
   views are dumb. Dealing becomes an explicit engine/store operation — no more
   side effects inside `render()`.
6. **AI**: deterministic simple heuristics — follow suit; play the lowest card that
   wins the trick when affordable, else the lowest card of the led suit; when void,
   discard the lowest non-trump or trump with the lowest card that wins the trick;
   when leading, lead a low card from the longest suit. No lookahead, no card
   counting, no signaling.

## UI

7. **Pacing**: fully automatic after the human's move. Computers play at ~600–800ms
   per card; a completed trick is held ~800ms, then collected; deals chain until a
   team reaches 7. The human's only input is choosing cards.
8. **Table**: computer hands face-down (new card-back style); human hand face-up and
   clickable; trump card shown face-up beside the dealer (existing `isLarge` card
   variant) with the trump suit called out in the header; current trick rendered
   center-table, one card per seat; header shows "N–S x — y E–W" plus deal number;
   subtle highlight on the seat whose turn it is.
9. **Game end**: winner overlay + "Play Again" button starting a fresh game
   (new random dealer, scores reset).

## Hygiene

10. Cleanup package (all approved):
    - Delete `src/__reference_only__.js` — zero references, proprietary cardgames.io
      license with an explicit do-not-use notice.
    - Strip bid-whist leftovers: `SuitEnum.SPECIAL`, `LITTLE_JOKER`/`BIG_JOKER`,
      `CardModel._score`, `CardModel._isLarge` (the `Card` UI uses its own `isLarge`
      prop, not the model's).
    - Tidy `DeckModel`: remove the `console.log` spam and the 1000-swap shuffle in
      favor of a clean Fisher–Yates. (Note: `build()` was verified correct — the
      `- 2` excludes the two jokers, so it generates A–K × 4 suits = 52 cards;
      the earlier "no King" suspicion was wrong.)
    - Replace `HandModel`'s `uuid/v4` (undeclared dependency, misused as a type)
      with a simple incrementing id; no new dependency.
    - Make `HandSpread` render `hand.cards` reactively instead of a stale
      mount-time snapshot.
    - `package.json` description: "Bid Whist card game" → "Classic Whist card game".
    - Delete the empty root `Dockerfile` and `docker-compose.yml` (0 bytes); leave
      `nginx/` untouched (out of scope; Cloudflare Pages becomes the deploy path).

## Tests

11. **TDD for engine + AI** with the existing mocha/chai/ts-node setup (`yarn test`):
    test-first for deck, deal, trump, legal moves, trick resolution, scoring, deal
    rotation, and AI heuristics. Replace the bogus `DeckModel.test.ts`
    (object-identity assertion that can never pass). No UI/DOM tests — the Cloudflare
    preview deploys are the UI verification.

## Stack

12. **Keep the stack as-is** (React 16, MobX 5, TypeScript 3.9, webpack 4,
    react-bootstrap 1). Minimal fixes only if install/build breaks (e.g. webpack 4
    on modern Node needs `--openssl-legacy-provider`). Upgrades are a separate,
    later project.

## Cloudflare previews

13. **GitHub Action + `wrangler-action`**:
    - On `pull_request`: install → `yarn test` → `yarn build` → deploy to Cloudflare
      Pages as a branch preview → deployment URL commented on the PR.
    - On push to `main`: same pipeline, deployed to the production Pages environment.
    - One-time setup (needs the repo owner): create the Pages project
      (`wrangler pages project create type-whist`) and set the `CLOUDFLARE_API_TOKEN`
      repository secret.

## Branching — three PRs

- **PR #39** (`docs/agent-guidance`): the untracked `CONTEXT.md`,
  `docs/rules/classic-whist.md`, and this plan join the existing docs PR.
- **`chore/cf-pages-preview`** off `main`: the CI workflow, independent of the game,
  mergeable on its own (deploy steps stay red until the secret is set).
- **`feat/classic-whist`** off `docs/agent-guidance`: engine (test-first), AI, store
  wiring, UI, cleanup. Gets a preview URL because the CI PR lands first.

## Execution order

1. Commit docs (CONTEXT.md, rules, this plan) to `docs/agent-guidance`.
2. `chore/cf-pages-preview` branch + workflow.
3. `feat/classic-whist` branch: engine TDD → store wiring → UI → cleanup.