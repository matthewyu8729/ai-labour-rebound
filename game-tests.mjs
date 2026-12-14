import assert from 'node:assert/strict';
import './dist/model.js';
import './dist/scenario-model.js';
import './dist/lawyers-data.js';
import './dist/lawyers-model.js';
import { campaigns, difficulty, evidence } from './dist/game/legal.mjs';
import { modelLink, rebound, years } from './dist/game/economy.mjs';
import { currentEvent, ended, fitPlan, newRun, prepare, readSave, runYear, saveKey, writeSave } from './dist/game/state.mjs';
import { achievements, isDiscovery, score } from './dist/game/progression.mjs';

const legal = campaigns.legal;
const seed = 47941;
const epsilon = 1e-6;
const eq = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < epsilon, `${message}: ${actual} != ${expected}`);
const technology = ['intake','drafting','research','review','platform','analysis','workflow'];

assert.equal(evidence.elasticity, ScenarioModel.elasticityEstimate(LawyerData.central.segments[0].demand).epsilon);
assert.equal(evidence.hourlyCost, LawyerData.central.segments[0].market.w);
assert.equal(evidence.typicalPass, LawyerData.central.segments[0].market.tau);
assert.equal(evidence.referenceAiCost, LawyerData.central.segments[0].market.k);
assert.equal(evidence.centralSaving, ScenarioModel.timeEstimate(LawyerData.central.segments[0].time).saved);
assert.equal(evidence.highElasticity, ScenarioModel.elasticityEstimate(LawyersModel.preset('high').segments[0].demand).epsilon);

function consistency(prior, row) {
  const district = row.district;
  const company = row.company;
  assert.ok(row.price > 0 && row.rivalPrice > 0 && row.coreHours > 0);
  assert.ok(row.staff >= 1 && row.staff <= legal.base.maxStaff);
  assert.ok(row.adoption >= 0 && row.adoption <= 1);
  assert.ok(row.billableHours >= 0 && row.billableHours <= row.capacity && row.capacity <= row.paidHours);
  assert.ok(row.cases >= 0 && row.cases <= company.requests);
  assert.ok(row.interest.every(line => line.served >= 0 && line.served <= line.requests && Number.isInteger(line.served)));
  assert.ok(row.satisfaction >= 25 && row.satisfaction <= 99);
  eq(row.operating, Object.values(row.expenses).reduce((a,b)=>a+b, 0), 'Recurring costs');
  eq(row.upfront, Object.values(row.expenditure).reduce((a,b)=>a+b, 0), 'Upfront costs');
  eq(row.revenue, row.interest.reduce((a,b)=>a+b.served*b.price, 0), 'Delivered case revenue');
  eq(row.cases, row.interest.reduce((a,b)=>a+b.served, 0), 'Case count');
  eq(row.profit, row.revenue - row.operating - row.upfront, 'Profit');
  eq(row.cash, prior.cash + row.profit, 'Cash ledger');
  eq(district.firmAssigned + district.rivalAssigned, district.coreRequests, 'Core transfers sum to zero districtwide');
  eq(district.newCases, district.demand - district.beforeDemand, 'Demand compared with no AI');
  eq(district.newCases, district.priceCases + district.newServiceCases + district.trustCases, 'All demand drivers reconcile');
  eq(district.saved, district.before - district.fixed, 'Initial savings');
  eq(row.paidHours, legal.base.paidPerStaff * (prior.staff + .75 * (row.staff - prior.staff)), 'Paid hours use effective headcount');
  if (district.value !== null) eq(district.value, 100 * (district.after - district.fixed)/district.saved, 'Rebound calculation');
  else assert.ok(district.saved <= epsilon);
  if (isDiscovery(row)) {
    assert.ok(district.after > district.before && district.newCases > 0);
    assert.ok(row.coreHours < district.snapshot.h0);
  }
  const link = new URL(modelLink(row), 'https://example.org/ai-labour-rebound/game/');
  assert.equal(link.pathname, '/ai-labour-rebound/');
  const scenario = ScenarioModel.deserialize(link.searchParams.get('scenario'));
  const exported = ScenarioModel.calculate(scenario);
  assert.equal(exported.valid, true);
  eq(exported.rows[0].P1, row.price, 'Pricing snapshot');
  eq(exported.rows[0].h1, row.coreHours, 'Hours snapshot');
  eq(exported.rows[0].Q1 - exported.rows[0].Q1 / (1 + exported.rows[0].growth / 100), district.coreOriginated, 'New purchases in projected pricing snapshot');
}

const named = {
  margin: { tech:technology, pricing:'hold', cut:[2,5] },
  discount: { tech:technology, pricing:'access', adapt:true },
  premium: { tech:[], pricing:'premium', train:[1,2,3] },
  expansion: { tech:['intake','drafting','review','platform','research','analysis','workflow'], pricing:'access', expansion:true, train:[3], adapt:true },
  noAI: { tech:[], pricing:'hold' },
  excessive: { tech:['intake'], pricing:'access', staff:3, train:[1], pay:'competitive' },
  balanced: { tech:['research','intake','drafting','analysis','review','platform','workflow'], pricing:'share', adapt:true },
  pact: { tech:technology, pricing:'covenant', expansion:true, adapt:true },
};

function strategy(state, mode) {
  const year = state.history.length + 1;
  const plan = { ...state.plan, pricing:mode.pricing, pay:mode.pay || 'standard',
    training:mode.train?.includes(year) ? 'expert' : 'none',
    staff:mode.staff || (mode.cut?.includes(year) ? -1 : 0), reply: currentEvent(state).replies ? 1 : null };
  plan.tech = mode.tech.find(id=>fitPlan(state,{ ...plan, tech:id }).tech===id) || '';
  if(mode.expansion) {
    plan.program = legal.programs.find(m=>fitPlan(state,{...plan,program:m.id}).program===m.id)?.id || '';
  }
  if(mode.adapt) {
    const outlook = prepare(state,plan);
    const fill = outlook.company.after/outlook.capacity;
    if(fill > 1.06 && state.cash > 120000) plan.staff = fill > 1.25 ? 2 : 1;
    if(fill < .78 && state.staff > 4) plan.staff = -1;
  }
  if(prepare(state,plan).upfront>state.cash) Object.assign(plan,{tech:'',program:'',training:'none',staff:0});
  return fitPlan(state,plan);
}

function play(mode, level = 'standard', gameSeed = seed) {
  let state = newRun('Race & Finch ⚖', level, gameSeed);
  while (!ended(state)) {
    const plan = strategy(state,mode);
    const forecast = prepare(state,plan);
    const next = runYear({ ...state, pending:false, plan });
    const result = next.history.at(-1);
    consistency(state,result);
    const { earned, ...closed } = result;
    assert.deepEqual(forecast, closed, 'Forecast matches closing under the same decisions');
    state = next;
  }
  return state;
}

const outcomes = Object.fromEntries(Object.entries(named).map(([name, mode])=>[name,play(mode)]));
for(const [name,campaign] of Object.entries(outcomes)) {
  if(name==='excessive') {
    assert.ok(campaign.cash < 0 && campaign.history.length < years);
    assert.ok(score(campaign.history,campaign).total <= 39);
  } else {
    assert.equal(campaign.history.length, years, name);
    assert.ok(campaign.cash >= 0);
  }
  assert.equal(new Set(campaign.awards).size,campaign.awards.length);
  assert.ok(campaign.awards.every(id=>achievements.some(a=>a.id===id)));
  console.log(name, `· ${campaign.history.length} years · $${Math.round(campaign.cash/1000)}k cash · ${campaign.history.at(-1).cases} cases at close`);
}

assert.ok(outcomes.margin.history.some(row=>row.district.tone==='neutral' && row.district.value===0));
assert.ok(outcomes.margin.history.some(row=>row.district.tone==='negative'));
assert.ok(outcomes.discount.history.some(row=>row.district.tone==='partial'));
assert.ok(outcomes.expansion.history.some(isDiscovery));
assert.ok(outcomes.pact.history.some(row=>row.district.tone==='full'));
assert.ok(outcomes.noAI.history.every(row=>row.adoption===0 && row.toolCount===0));
assert.ok(outcomes.margin.staff < legal.base.staff);
assert.ok(outcomes.expansion.staff > legal.base.staff);
assert.notEqual(outcomes.margin.cash, outcomes.expansion.cash);
assert.equal(rebound(100,80,70).tone,'negative');
assert.equal(rebound(100,80,80).tone,'neutral');
assert.equal(rebound(100,80,94).tone,'partial');
assert.equal(rebound(100,100,120).value,null);
assert.equal(rebound(100,80,100).tone,'full');
assert.equal(rebound(100,80,110).tone,'backfire');

let state = newRun('New firm','standard',seed);
assert.deepEqual(state.events, newRun('Different','expert',seed).events);
assert.notDeepEqual(state.events,newRun('Different','standard',seed+1).events);
assert.equal(new Set(state.events).size,years);
assert.deepEqual(fitPlan(state,{tech:'workflow',program:'compliance',pricing:'covenant',staff:999,training:'expert'}), {
  staff: 3, tech:'',program:'',pricing:'hold',training:'expert',pay:'standard',reply:null,
});
assert.throws(()=>runYear({ ...state, cash:1, plan:{...state.plan,tech:'intake'} }), /reserve/);
state = runYear({ ...state, plan:{ ...state.plan, tech:'intake' } });
assert.throws(()=>runYear(state), /Close the current report/);
assert.throws(()=>runYear({...state,pending:false}), /choose a response/i);
const staged = fitPlan(state, {...state.plan, tech:'drafting', program:'clinic', reply:1});
assert.equal(staged.program,'clinic');
assert.equal(fitPlan({...state,tech:[]},staged).program,'');
state = {...state,pending:false,plan:staged};
const mem = new Map();
const storage = { getItem: key=>mem.get(key), setItem:(key,value)=>mem.set(key,value) };
assert.ok(writeSave(storage,state,['automation']));
assert.deepEqual(readSave(storage).run,state);
const pending = runYear(state);
assert.ok(writeSave(storage,pending,['automation']));
assert.deepEqual(readSave(storage).run,pending);
const invalid = JSON.parse(mem.get(saveKey));
invalid.run.log[0].staff = 999;
mem.set(saveKey,JSON.stringify(invalid));
assert.equal(readSave(storage).run,null);
mem.set(saveKey,'{"version":0}');
assert.match(readSave(storage).notice,/could not be opened/);
assert.equal(writeSave({setItem(){throw new Error('Denied');}}, state, []), false);

for (const level of Object.keys(difficulty)) {
  for (let variant = 1; variant <= 54; variant++) {
    const mode = Object.values(named)[variant % Object.keys(named).length];
    play(mode, level, 919 * variant * (variant + 1));
  }
}
console.log('162 additional seeded campaigns checked. Model, financial, capacity, progression and save checks passed.');
