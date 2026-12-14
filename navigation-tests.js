'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
const base = new URL('https://example.org/ai-labour-rebound/');
const occupations = [
  ['lawyers','U.S. Lawyers'],
  ['software-developers','Software developers'],
  ['graphic-designers','Graphic designers'],
  ['customer-service-representatives','Customer service representatives'],
  ['written-translation','Written Translation'],
];
const expected = occupations.map(([slug, label]) => [new URL('occupations/' + slug + '/', base).href, label]);
const pages = fs.readdirSync(root, {recursive:true}).filter(file => file.endsWith('.html'));
assert(pages.length >= 16);
for (const file of pages) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const resolve = ref => new URL(ref, new URL(file, base)).href;
  const header = html.match(/<header class="lab-site-header">([\s\S]*?)<\/header>/)?.[1];
  assert(header, file + ' missing shared header');
  const menu = header.match(/<div class="occupation-links">([\s\S]*?)<\/div>/)?.[1];
  assert(menu, file + ' missing occupation links');
  const links = [...menu.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(m => [resolve(m[1]),m[2]]), expected, file);
  const destinations = [...header.matchAll(/href="([^"]+)"/g)].map(m => resolve(m[1]));
  for (const ref of ['#workspace','learn/','model-flow/','comparison/','game/']) {
    assert(destinations.includes(new URL(ref, base).href), file + ' missing ' + ref);
  }
  const logo = header.match(/class="lab-logo" src="([^"]+)"/)?.[1];
  assert.equal(resolve(logo), new URL('assets/lab-logo.png', base).href, file);
  assert(html.includes('/site-navigation.css'), file + ' missing navigation styles');
}
console.log('PASS complete navigation, occupation labels and lab logo on ' + pages.length + ' pages.');
