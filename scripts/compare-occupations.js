const fs = require('node:fs');
const assert = require('node:assert/strict');
require('../dist/model.js');
require('../dist/scenario-model.js');

const occupations = JSON.parse(fs.readFileSync(0, 'utf8'));
const modes = ['scenario', 'time', 'price'];
const near = (actual, expected, label) => {
  assert(Number.isFinite(actual) && Number.isFinite(expected), label + ' needs finite values');
  assert(Math.abs(actual - expected) <= 1e-10 * Math.max(1, Math.abs(expected)),
    label + ': engine ' + actual + ', source ' + expected);
};

for (const occupation of occupations) {
  const {scenario, checks, slug} = occupation;
  assert.equal(scenario.version, 3, slug);
  const central = ScenarioModel.deserialize(JSON.stringify(scenario));
  assert.equal(central.comparison.mode, 'scenario', slug);
  occupation.results = {};
  for (const mode of modes) {
    const inputs = ScenarioModel.copy(central);
    inputs.comparison = {mode, timeSaving: .2, priceCut: .1};
    const result = ScenarioModel.calculate(inputs);
    const label = slug + ' ' + mode;
    assert(result.valid && result.totalValid, label + ': ' + result.errors.join(' '));
    result.marketReturned = 0;
    result.fundedReturned = 0;
    for (const [index, row] of result.rows.entries()) {
      const segment = inputs.segments[index];
      row.returned = row.Hexisting - row.Hfixed;
      result[row.type === 'market' ? 'marketReturned' : 'fundedReturned'] += row.returned;
      if (mode === 'time') near(row.r, .8, label + ' remaining hours ratio');
      if (mode === 'price') {
        if (row.type === 'market') near(row.P1 / segment.market.P0, .9, label + ' price ratio');
        else near(row.Hexisting, occupation.results.scenario.rows[index].Hexisting, label + ' funded hours');
      }
      if (row.type === 'market') row.priceCut = 1 - row.P1 / segment.market.P0;
    }
    result.savedShare = result.S / result.H0;
    result.returned = result.Htotal - result.Hfixed;
    result.netHours = result.Htotal - result.H0;
    near(result.marketReturned + result.fundedReturned + result.Hnew,
      result.returned, label + ' hours accounting');
    if (mode === 'time') near(result.savedShare, .2, label + ' total saving');
    if (mode === 'price') near(result.S, occupation.results.scenario.S, label + ' original time saving');
    occupation.results[mode] = result;
  }
  for (const {key, value, cell} of checks) {
    const actual = key.split('.').reduce((parent, part) => parent[part], occupation.results.scenario);
    near(actual, value, slug + ' ' + cell + ' (' + key + ')');
  }
}
process.stdout.write(JSON.stringify(occupations));
