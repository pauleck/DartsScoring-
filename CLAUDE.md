# Darts Scoring

Live site: https://dartsscoring.eccleston.workers.dev

Scoreboard for an 11-inch tablet mounted beside a dartboard. Games: 501, Horse Race, Clean Sweep, Cricket.
Rules and design notes are in `docs/spec.md`.

## Deploying

- Push to `main`. Cloudflare Workers Builds deploys it with `npx wrangler deploy`, usually within a minute.
- `name` in `wrangler.jsonc` must stay `dartsscoring`, the Worker's name in Cloudflare.
- Never commit tokens or secrets. This repo has been public.

## Code

- The whole app is `public/index.html`: plain HTML, CSS and JavaScript, with no build step.
- All state is in `s`. Buttons use `data-a="action:arg"`, handled by `act`. Each screen is a function in `screens`.
- Players are fixed in `FAMILY`. Games in progress are not restored after a refresh.
- Every dart of every game is collected in the device's `localStorage`, one record per game under `darts:game:<id>` (format in the comment above `STORE`). It is only on that device. A database and stats come later, so keep old records readable: raise `v` if the format changes.

## Design rules

- Horizontal only. Never add a vertical layout; an upright device shows the same screen turned on its side.
- Must be readable from the throw line: black background, white numbers, yellow for what matters now.
- Keep buttons large and centred. Size everything with `calc(var(--u)*N)`, based on a 1194x834 screen.
- Huge text can cover nearby buttons, so give it `pointer-events: none`.

## Version (every push that changes the app)

The menu shows the version with its build date and time (New York time). You decide which number goes up:

- **major** (1.4 to 2.0): a new game, saved data or logins, or a change that players must relearn.
- **minor** (1.4 to 1.5): everything else, such as fixes, looks and small rule changes.

Run `node scripts/version.mjs minor` (or `major`) as the last step before committing, then `node scripts/version.mjs check`. If the check fails, don't push. Tell the user the new version number.

## Before pushing

Play the changed game to the end in a browser, including Undo, and look at every changed screen at 1194x790.
