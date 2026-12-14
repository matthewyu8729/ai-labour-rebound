import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
const cwd = new URL('../', import.meta.url);
const suites = readdirSync(cwd).filter(file =>
  /(?:^|-)tests\.m?js$/.test(file) || file === 'graph-checks.js'
);
for (const file of suites.sort()) {
  console.log('\n' + file);
  execFileSync(process.execPath, [file], {cwd, stdio:'inherit'});
}
console.log('\nAll ' + suites.length + ' suites passed.');
