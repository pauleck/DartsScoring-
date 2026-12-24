# Darts Scoring

A darts scoreboard for an 11-inch tablet mounted beside the board, used in horizontal.
Games: 501, Horse Race, Clean Sweep and Cricket.

- `public/index.html`: the whole app, with no build step
- `wrangler.jsonc`: Cloudflare Workers settings
- `docs/spec.md`: game rules and design notes

Every push to `main` deploys through Cloudflare Workers Builds (deploy command: `npx wrangler deploy`).

Players are fixed in the code for now (`FAMILY` in `public/index.html`), and nothing is saved between games.
