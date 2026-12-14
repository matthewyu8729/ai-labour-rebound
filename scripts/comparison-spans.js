// Build the comparison page's derived data from the five supplied calibration folders.
// Usage: node scripts/comparison-spans.js PATH_TO_PACKAGE_PARENT
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../dist/model.js');
require('../dist/scenario-model.js');
require('../dist/lawyers-data.js');
require('../dist/lawyers-model.js');

const packages = process.argv[2];
assert(packages, 'Provide the parent folder containing the five research packages.');
const SM = ScenarioModel;

function read(folder, name) {
  return JSON.parse(fs.readFileSync(path.join(packages, folder + '_Jevons', name), 'utf8'));
}
const central = {
  lawyers: read('Lawyers', 'US-lawyers-scenario.json'),
  translation: read('Translation', 'Translation-central.json'),
  software: read('Software', 'US-software-scenario.json'),
  graphic: read('Graphic', 'US-graphic-design-scenario.json'),
  customer: read('Customer', 'US-customer-service-scenario.json')
};
const find = (s, id) => s.segments.find(segment => segment.id === id);
const fund = (s, id, D, F) => Object.assign(find(s, id), {D,F});
const market = (s, id, tau, buyers = {}) => {
  const segment = find(s, id);
  segment.market.tau = tau;
  Object.assign(segment.demand.buyers, buyers);
};
const translationLow = read('Translation', 'Translation-lower-hours.json');
const translationHigh = read('Translation', 'Translation-higher-hours.json');

const studies = [
  {
    key: 'lawyers', label: 'Lawyers', slug: 'lawyers',
    source: 'US-lawyers-evidence.xlsx · Sensitivity, rows 37–38. The detailed study includes the underlying evidence.',
    low: ['Unfavourable demand alignment', LawyersModel.preset('low')],
    high: ['Strong buyers and full pass-through', LawyersModel.preset('high')],
    expected: [[0, -.03147066309660451], [39.7052740373569, -.01897515007272432], [147.5943517050745, .01497825807811703]]
  },
  {
    key: 'translation', label: 'Written translation', slug: 'translation',
    source: 'Translation-evidence.xlsx · Cases, rows 2–5, and the two hours scenario files. The low case uses their documented demand and funding assumptions with central productivity. This row covers a 5,000-hour U.S. portfolio.',
    low: ['Lower-hours demand assumptions at central productivity', translationLow],
    high: ['Higher-hours case', translationHigh],
    // The lower case is a derived rerun. Its source workbook combines lower demand with more time saving.
    expected: [null, [30.74249091116368, -.04703970017313763], [140.00268934379407, .027169826602305047]]
  },
  {
    key: 'software', label: 'Software developers', slug: 'software-development',
    source: 'US-software-evidence.xlsx · Sensitivity, rows 3 and 7, and Master, rows 150–154. The high case uses the documented 20% and 15% increases in desired work and the 5% higher hours caps.',
    low: ['No extra funded work', s => { fund(s, 'publisher', 1, 1); fund(s, 'internal', 1, 1); }],
    high: ['Expanded backlogs and funding', s => { fund(s, 'publisher', 1.20, 1.05); fund(s, 'internal', 1.15, 1.05); }],
    expected: [[6.98618804234847, -.04865402121892615], [61.1926307187834, -.020299507446471132], [145.85293865765347, .02398493087688225]]
  },
  {
    key: 'graphic', label: 'Graphic designers', slug: 'graphic-design',
    source: 'US-graphic-design-evidence.xlsx · Scenarios, rows 5–8.',
    low: ['Weak demand and reduced funding', s => { market(s, 'external', 0, {i:0,c:0}); fund(s,'internal',1,.95); }],
    high: ['Strong buying and additional funded briefs', s => { market(s,'external',1,{i:1/.9-1,L:.54,c:.2,v:.5}); fund(s,'internal',1.17,1.05); }],
    expected: [[-12.716441436929807, -.04659697510865268], [68.14693777510353, -.013168055420365476], [172.75791029703333, .03007811896692547]]
  },
  {
    key: 'customer', label: 'Customer service representatives', slug: 'customer-service',
    source: 'US-customer-service-evidence.xlsx · Sensitivity, rows 2–5.',
    low: ['Lower human hours', s => { market(s,'outsourced',0); fund(s,'funded',1,.96); }],
    high: ['Higher human hours', s => { fund(s,'funded',1.04,1.02); }],
    expected: [[-146.2530406005195, -.03846498399999998], [65.33368406465536, -.005414915018065236], [207.6784816419333, .016819492110232703]]
  }
];

// Pick out only the response inputs. This leaves the central time worksheets, baseline
// hours, units, cost inputs, and coverage unchanged even if the source preset differs.
function demandOnly(base, preset) {
  const scenario = SM.copy(base);
  if (typeof preset === 'function') preset(scenario);
  else if (preset) {
    for (const segment of scenario.segments) {
      const saved = find(preset, segment.id);
      assert.equal(saved.type, segment.type);
      if (segment.type === 'market') {
        segment.market.tau = saved.market.tau;
        segment.demand = SM.copy(saved.demand);
      } else {
        segment.D = saved.D;
        segment.F = saved.F;
      }
    }
  }
  scenario.comparison.mode = 'scenario';
  scenario.M = 0;
  return scenario;
}

const buyerFields = {
  d: ['Reference buyer discount', 'percent'],
  i: ['Extra purchases by existing buyers (% of baseline purchases)', 'percent'],
  L: ['Qualified prospects per current buyer', 'ratio'],
  c: ['Qualified prospects who become buyers', 'percent'],
  v: ['New buyer’s purchase size relative to a current buyer', 'ratio']
};

function changedInputs(configs) {
  const rows = [];
  const add = (label, unit, values) => {
    if (values.some(value => value !== values[1])) rows.push({label,unit,values});
  };
  for (const [index, segment] of configs[1].segments.entries()) {
    const across = readValue => configs.map(s => readValue(s.segments[index]));
    if (segment.type === 'market') {
      add('Cost savings passed into buyer prices', 'percent', across(x => x.market.tau));
      add('Buyer response method', 'text', across(x => x.demand.method === 'buyers' ? 'Buyer worksheet' : 'Direct elasticity'));
      add('Direct buyer elasticity', 'ratio', across(x => x.demand.method === 'direct' ? x.demand.epsilon : null));
      for (const [field,[label,unit]] of Object.entries(buyerFields)) {
        add(label, unit, across(x => x.demand.method === 'buyers' ? x.demand.buyers[field] : null));
      }
    } else {
      add(segment.name + ' · desired workload', 'baseline', across(x => x.D));
      add(segment.name + ' · authorized hours', 'baseline', across(x => x.F));
    }
  }
  return rows;
}

function near(actual, expected, label) {
  assert(Math.abs(actual - expected) < 1e-9, label + ': ' + actual + ' vs ' + expected);
}

function results(study) {
  const {key,label,slug,source,low,high,expected} = study;
  const configs = [low[1], null, high[1]].map(source => demandOnly(central[key], source));
  const names = [low[0], 'Central estimate', high[0]];
  const baseline = SM.calculate(configs[1]);
  const markers = configs.map((config, index) => {
    const r = SM.calculate(config);
    assert(r.valid && r.totalValid, key + ' ' + r.errors.join(' '));
    assert.equal(r.H0, baseline.H0);
    assert.equal(r.Hfixed, baseline.Hfixed);
    assert.equal(r.Hnew, 0);
    if (expected[index]) {
      near(r.totalRebound, expected[index][0], key + ' ' + names[index] + ' rebound');
      near(r.net, expected[index][1], key + ' ' + names[index] + ' net hours');
    }
    return {name:names[index], initial:100 * r.S / r.H0, rebound:r.totalRebound, net:100 * r.net};
  });
  if (markers.every(x => x.rebound !== null)) {
    assert(markers[0].rebound <= markers[1].rebound && markers[1].rebound <= markers[2].rebound, key);
  }
  // The published comparison does not add new-service revenue in the central cases.
  assert.equal(central[key].M, 0, key + ' has a nonzero published central M. Document the difference.');
  return {key,label,slug,source,markers,inputs:changedInputs(configs)};
}
const data = studies.map(results);
fs.writeFileSync(path.join(__dirname, '../dist/comparison/span-data.js'),
  '/* Generated by scripts/comparison-spans.js. */\nconst comparisonSpanData = ' + JSON.stringify(data, null, 2) + ';\n');
for (const {label,markers} of data) {
  console.log(label, markers.map(({initial,rebound,net}) => [initial,rebound,net].map(x => x?.toFixed(6) ?? 'undefined').join(' / ')).join(' | '));
}
