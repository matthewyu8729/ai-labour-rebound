'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const source = path.join(__dirname, 'dist');
const mount = 'ai-labour-rebound';
const base = new URL('https://example.org/' + mount + '/');
const files = new Set();
const allowed = /\.(?:html|js|mjs|css|webp|png|ttf|svg)$|^images\/learn\/manifest\.json$|^game\/assets\/space-grotesk-OFL\.txt$/;

function collect(dir = '') {
  for (const entry of fs.readdirSync(path.join(source, dir), {withFileTypes:true})) {
    const file = path.posix.join(dir, entry.name);
    if (entry.name === '.DS_Store') continue;
    assert(!entry.name.startsWith('.') && !entry.isSymbolicLink(), 'Unsafe entry ' + file);
    if (entry.isDirectory()) collect(file);
    else {
      assert(entry.isFile() && allowed.test(file), 'Unexpected site asset ' + file);
      files.add(file);
    }
  }
}

let count = 0;
function check(from, ref) {
  if (/^(?:https?:|mailto:|data:|#)/i.test(ref)) return;
  assert(!ref.startsWith('/'), from + ' has a root-relative reference ' + ref);
  const url = new URL(ref, new URL(from, base));
  assert(url.href.startsWith(base.href), from + ' leaves the project at ' + ref);
  const target = decodeURIComponent(url.pathname.slice(base.pathname.length));
  const file = target && !target.endsWith('/') ? target : target + 'index.html';
  assert(files.has(file), from + ' points to missing ' + file);
  count++;
}

collect();
for (const file of files) {
  const full = path.join(source, file);
  if (!/\.(?:html|css|m?js|json)$/.test(file)) continue;
  const text = fs.readFileSync(full,'utf8');
  if (file.endsWith('.html')) {
    const scripts = new Set();
    for (const m of text.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) {
      check(file, m[1]);
      if (/\.m?js(?:\?|$)/.test(m[1])) {
        assert(!scripts.has(m[1]), 'Duplicate script in ' + file);
        scripts.add(m[1]);
      }
    }
  } else if (file.endsWith('.css')) {
    for (const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) check(file, m[1]);
  } else if (file.endsWith('.json')) {
    const manifest = JSON.parse(text);
    check(file, manifest.creditsPath);
    for (const image of manifest.assets) {
      check(file, image.path);
      check(file, image.creditPath);
    }
  } else {
    execFileSync(process.execPath, ['--check', full]);
    for (const m of text.matchAll(/(?:^import\s+(?:[^;\n]*?from\s+)?|new URL\()["'](\.{1,2}\/[^"']+)["']/gm)) check(file, m[1]);
    assert(!/(?:href=|src=|fetch\(|\.href\s*=\s*)["']\//.test(text), 'Absolute path in ' + file);
  }
}
execFileSync(process.execPath, ['navigation-tests.js'], {cwd:__dirname,stdio:'inherit'});
console.log('PASS syntax, ' + files.size + ' files and ' + count + ' local references.');

if (process.argv.includes('--build')) {
  const parent = path.join(__dirname, '_site');
  const output = path.join(parent, mount);
  fs.mkdirSync(parent, {recursive:true});
  assert(!fs.lstatSync(parent).isSymbolicLink());
  // Only the generated project directory is replaced. Never copy the repository root.
  fs.rmSync(output, {recursive:true, force:true});
  for (const file of files) {
    const dest = path.join(output, file);
    fs.mkdirSync(path.dirname(dest), {recursive:true});
    fs.copyFileSync(path.join(source,file), dest);
  }
  console.log('Built _site/' + mount + '/');
}
