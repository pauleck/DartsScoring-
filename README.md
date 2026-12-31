# Darts Scoring

A darts scoreboard for an 11-inch tablet mounted beside the board, used in horizontal.
Games: 501, Horse Race, Clean Sweep, Cricket, Pie, Killer, Park Tycoon and Last Orders.

- `public/index.html`: the whole app, with no build step
- `src/worker.js`: receives 501 matches and stores them in the database
- `migrations/`: the database structure
- `wrangler.jsonc`: Cloudflare Workers settings
- `docs/spec.md`: game rules and design notes

Every push to `main` deploys through Cloudflare Workers Builds (deploy command: `npx wrangler deploy`).

## Setting up the database (once)

Add three repository secrets under Settings > Secrets and variables > Actions, then run **Set up database** from the Actions tab:

- `CLOUDFLARE_API_TOKEN`: a custom token with Account > D1 > Edit and Account > Workers Scripts > Edit
- `CLOUDFLARE_ACCOUNT_ID`
- `DARTS_PASSCODE`: a family passcode of at least 12 characters, typed once on the iPad under **Set up backup**

Run it again whenever `migrations/` gets a new file.

Players are fixed in the code for now (`FAMILY` in `public/index.html`).
