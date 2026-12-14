import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { rebound, steam, demand, tellers, legal, software } from './dist/learn/lesson-model.mjs';

const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-9, `${actual} differs from ${expected}`);

for (const [multiplier, use, percent, change, label] of [
  [1, 50, 0, -50, 'No rebound'],
  [1.5, 75, 50, -25, 'Partial rebound'],
  [2, 100, 100, 0, 'Full rebound'],
  [3, 150, 200, 50, 'Backfire'],
]) {
  const result = steam(50, multiplier);
  assert.equal(result.actual, use);
  assert.equal(result.percent, percent);
  assert.equal(result.expectedSavings, 50);
  assert.equal(result.actualSavings, 100 - use);
  assert.equal(result.change, change);
  assert.equal(result.outcome, label);
}

assert.equal(steam(0, 4).percent, null);
assert.equal(steam(0, 4).change, 300);
assert(Number.isFinite(steam(90, 4).percent));
for (const [use, percentage] of [[50, 0], [75, 50], [100, 100], [125, 150]]) {
  assert.equal(rebound(100, 50, use).percent, percentage);
}
near(demand(0).actual, 60);
near(demand(1).actual, 100);
near(demand(2).actual, 500 / 3);
assert.equal(demand(0.95).outcome, 'Partial rebound');
assert.equal(demand(1).outcome, 'Full rebound');
assert.equal(demand(1.05).outcome, 'Backfire');
assert.deepEqual(tellers(143, 13), { baseline: 2000, fixed: 1300, actual: 1859 });
assert.equal(tellers(160, 13).actual, 2080);
for (const [passThrough, fee, matters, hours] of [
  [0, 100, 10, 14],
  [33, 90.1, 10, 14],
  [34, 89.8, 16, 22.4],
  [67, 79.9, 23, 32.2],
  [100, 70, 32, 44.8],
]) {
  const result = legal(passThrough);
  near(result.fee, fee);
  assert.equal(result.matters, matters);
  near(result.actual, hours);
}
const baseline = software(1, 0);
assert.equal(baseline.count, 2);
assert.equal(baseline.hours, 128);
const faster = software(2, 0);
assert(faster.count > baseline.count);
assert.equal(software(4, 0).count, 5);
const delegated = software(4, 100);
assert.equal(delegated.count, 6);
assert.equal(delegated.hours, 105);
assert(delegated.hours < baseline.hours);
assert(delegated.projects.every(project => project.cost === 25 * project.work));

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const manifest = JSON.parse(read('./dist/images/learn/manifest.json'));
assert.equal(manifest.assets.length, 25);
assert.equal(new Set(manifest.assets.map(asset => asset.id)).size, 25);
const credits = read('./dist/images/learn/credits.html');
const lesson = read('./dist/learn/index.html');
const content = read('./dist/learn/lesson-content.mjs');
for (const asset of manifest.assets) {
  assert(existsSync(new URL(asset.path, new URL('./dist/images/learn/manifest.json', import.meta.url))), asset.id);
  assert(credits.includes(`id="${asset.id}"`), asset.id);
  assert(lesson.includes(`data-image="${asset.id}"`) || content.includes(`'${asset.id}'`), asset.id);
}
assert.equal((lesson.match(/data-chapter=/g) || []).length, 11);
console.log('Lesson equations, zero-saving and substitution cases, 11 chapters and 25 credited assets passed.');
