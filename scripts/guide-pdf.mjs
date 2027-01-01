// Imprime out/guide-baremes-2027/ en PDF dans public/guides/, avec Chrome ou Edge.
// À lancer après `npm run build`, à chaque changement de barème ; reconstruire ensuite le site pour copier le PDF.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const PORT = 3457;
const target = resolve('public/guides/guide-baremes-2027-monkalkulo.pdf');
const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('Chrome ou Edge introuvable : indiquez son chemin dans CHROME_PATH.');
if (!existsSync('out/guide-baremes-2027/index.html')) throw new Error('Lancez d’abord npm run build.');

const profile = mkdtempSync(join(tmpdir(), 'guide-'));
const server = spawn(process.execPath, ['scripts/serve-out.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
try {
  const url = `http://localhost:${PORT}/guide-baremes-2027/`;
  for (let i = 0; i < 50 && !(await fetch(url).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
  spawnSync(browser, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--no-pdf-header-footer', `--print-to-pdf=${target}`, '--virtual-time-budget=5000', url], { stdio: 'ignore', timeout: 60_000 });
} finally {
  server.kill();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${target} : ${Math.round(statSync(target).size / 1024)} Ko`);
