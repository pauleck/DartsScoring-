// Stamps the version shown on the menu.
//   node scripts/version.mjs minor|major   bump the version and stamp the date and time
//   node scripts/version.mjs check         fail if the app changed from what is on GitHub main without a new version
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const FILE = 'public/index.html';
const LINE = /const VERSION = '(\d+)\.(\d+)', BUILT = '([^']*)';/;
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const mode = process.argv[2];
const now = readFileSync(FILE, 'utf8');
const m = now.match(LINE);
if (!m) { console.error('No VERSION line found in ' + FILE); process.exit(1); }

if (mode === 'check') {
  git('fetch', '-q', 'origin', 'main');
  const old = git('show', 'FETCH_HEAD:' + FILE);
  const was = old.match(LINE);
  if (old !== now && was && Number(m[1]) * 1e4 + Number(m[2]) <= Number(was[1]) * 1e4 + Number(was[2])) {
    console.error(`The app changed but the version is still ${m[1]}.${m[2]}. Run: node scripts/version.mjs minor (or major)`);
    process.exit(1);
  }
  console.log(`Version OK: ${m[1]}.${m[2]}, ${m[3]}`);
} else if (mode === 'major' || mode === 'minor') {
  const v = mode === 'major' ? `${Number(m[1]) + 1}.0` : `${m[1]}.${Number(m[2]) + 1}`;
  const built = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).replace(/\u202f/g, ' ');
  writeFileSync(FILE, now.replace(LINE, `const VERSION = '${v}', BUILT = '${built}';`));
  console.log(`Version ${v}, ${built}`);
} else { console.error('Use: major, minor or check'); process.exit(1); }
