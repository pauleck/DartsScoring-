# Darts Scoring

Live site: https://dartsscoring.eccleston.workers.dev

Scoreboard for an 11-inch tablet mounted beside a dartboard. Games: 501, Horse Race, Clean Sweep, Cricket, Pie, Killer, Park Tycoon.
Rules and design notes are in `docs/spec.md`.

## Deploying

- **Always commit and push changes to `main` when done** so the user can test on the live site (after updating the version with `node scripts/version.mjs minor` or `major` and confirming `node scripts/version.mjs check` passes).
- Pushing to `main` triggers Cloudflare Workers Builds to deploy with `npx wrangler deploy`, usually within a minute.
- `name` in `wrangler.jsonc` must stay `dartsscoring`, the Worker's name in Cloudflare.
- Never commit tokens or secrets. This repo has been public.

## Code

- The whole app is `public/index.html`: plain HTML, CSS and JavaScript, with no build step.
- All state is in `s`. Buttons use `data-a="action:arg"`, handled by `act`. Each screen is a function in `screens`.
- Players are fixed in `FAMILY`. Games in progress are not restored after a refresh.
- 501 is stored only in the database. A finished match waits in `darts:outbox` until the database has it; unfinished ones are not saved, and Stats reads only from the database. Every dart of every other game is collected in the device's `localStorage`, one record per game under `darts:game:<id>` (format in the comment above `STORE`). Keep old records readable: raise `v` if the format changes. Cricket records are `v: 2`: each turn has `hits`, not darts. Pie turns also have `pie`, the middle number of that round's pie.
- Graphs share one screen with two looks, `raceGraph` (Total) and `addGraph` (Added); each game's settings are in `GRAPHS`.
- Menu tiles follow the family's mockup: a coloured tile per game with art from `public/menu/` (colours are the `.hub` CSS). The family supplies each game's animation as a video; it becomes a transparent animated `menu/<id>.webp` (background keyed out), because the tile text must not cover it.

## Database

- Cloudflare D1, database `darts`, binding `DB`. Tables and views are in `migrations/`. Never edit a migration that has run; add a new file.
- `src/worker.js` serves `/api/*`. It replays every match from its darts before storing it. Only 501 is stored so far; the other games stay on the iPad.
- The page sends finished matches with `backup()`. Sending twice is safe. Without a database or passcode the games must keep working, and finished 501 matches wait in the outbox.
- The GitHub action **Set up database** (run by hand) creates the database, applies new migrations, deploys, and sets the `DARTS_PASSCODE` secret. A push to `main` does not apply migrations.
- All `/api` calls need the family passcode. Never put it, or any token, in the repo or in chat.
- Test locally with `npx wrangler d1 migrations apply darts --local` and `npx wrangler dev --local`.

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
