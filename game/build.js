// Builds the browser game into dist/.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), dist = join(here, 'dist');

// VERSION at the repository root is the only source of the version number
function version() {
  const file = [join(here, '..', 'VERSION'), join(here, 'VERSION')].find(existsSync);
  return file ? readFileSync(file, 'utf8').trim() : 'unknown';
}
function commit() {
  if (process.env.GIT_COMMIT && process.env.GIT_COMMIT !== 'unknown') return process.env.GIT_COMMIT.slice(0, 7);
  try { return execSync('git rev-parse --short HEAD', { cwd: here, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'unknown'; }
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const info = { version: version(), commit: commit() };
await build({
  entryPoints: [join(here, 'client/main.js')], bundle: true, format: 'esm', minify: true, outfile: join(dist, 'main.js'),
  define: { __VERSION__: JSON.stringify(info.version), __COMMIT__: JSON.stringify(info.commit) }, logLevel: 'warning',
});
cpSync(join(here, 'client/index.html'), join(dist, 'index.html'));
cpSync(join(here, 'client/style.css'), join(dist, 'style.css'));
cpSync(join(here, 'client/assets'), join(dist, 'assets'), { recursive: true });
cpSync(join(here, 'content/fonts'), join(dist, 'fonts'), { recursive: true });
writeFileSync(join(dist, 'version.json'), JSON.stringify(info));
console.log(`built v${info.version} (${info.commit})`);
