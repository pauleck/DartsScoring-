// Run by the "Set up database" GitHub action. Safe to run again: it only adds what is missing.
//   1. creates the D1 database "darts" and writes its id into wrangler.jsonc
//   2. applies any new files in migrations/
//   3. stores the family passcode as a Worker secret
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const NAME = 'darts', CONFIG = 'wrangler.jsonc';
const wrangler = (args, input) => execFileSync('npx', ['wrangler', ...args], { encoding: 'utf8', input, stdio: [input === undefined ? 'inherit' : 'pipe', 'pipe', 'inherit'] });
const stop = (why) => { console.error(`::error::${why}`); process.exit(1); };

for (const k of ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID', 'DARTS_PASSCODE']) if (!process.env[k]?.trim()) stop(`The GitHub secret ${k} is missing`);
const passcode = process.env.DARTS_PASSCODE.trim();
if (passcode.length < 12) stop('DARTS_PASSCODE is too short. Use at least 12 characters, such as three or four random words');

const find = () => { const out = wrangler(['d1', 'list', '--json']); return JSON.parse(out.slice(out.indexOf('['))).find((d) => d.name === NAME)?.uuid; };
let id = find();
if (id) console.log('The database already exists'); else { wrangler(['d1', 'create', NAME, '--location', 'enam']); id = find(); }
if (!id) stop('Could not create the database');

const config = readFileSync(CONFIG, 'utf8');
if (!config.includes(id)) {
  if (config.includes('d1_databases')) stop(`${CONFIG} already points at a different database`);
  writeFileSync(CONFIG, config.replace(/\n}\s*$/, `,\n  "d1_databases": [{ "binding": "DB", "database_name": "${NAME}", "database_id": "${id}", "migrations_dir": "migrations" }]\n}\n`));
}
console.log(wrangler(['d1', 'migrations', 'apply', NAME, '--remote']));
wrangler(['deploy']);                                       // connects the site to the database
wrangler(['secret', 'put', 'DARTS_PASSCODE'], passcode);
console.log('Database ready');
