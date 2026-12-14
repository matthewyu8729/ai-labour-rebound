import { difficulty } from './legal.mjs';

const { calculate: calculatePurchases, classify } = globalThis.ReboundModel;
const { newSegment, serialize, timeEstimate } = globalThis.ScenarioModel;
export const years = 10;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const total = (items, key) => items.reduce((sum, item) => sum + item[key], 0);

export const training = {
  none: { name: 'Keep regular hours', cost: 0, time: 0 },
  ai: { name: 'AI literacy', cost: 7000, time: .035 },
  expert: { name: 'Specialist training', cost: 10000, time: .04 },
};
export const pay = {
  standard: { name: 'Market pay', factor: 1 },
  competitive: { name: 'Retention pay', factor: 1.06 },
};

export function setupPreview(campaign, state, plan, event) {
  const { base, tech, programs, pricing, evidence } = campaign;
  const mode = difficulty[state.difficulty];
  const year = state.history.length + 1;
  const mods = event.mods || {};
  const reply = event.replies?.[plan.reply] || {};
  const selectedTech = tech.find(item => item.id === plan.tech);
  const selectedProgram = programs.find(item => item.id === plan.program);
  const tools = tech.filter(item => state.tech.includes(item.id) || item === selectedTech);
  const markets = programs.filter(item => state.programs.includes(item.id) || item === selectedProgram);
  const quote = pricing.find(item => item.id === plan.pricing);
  const plannedTraining = training[plan.training];
  const recruitment = Math.max(1, mode.hire + (mods.hires || 0) + (reply.hires || 0));
  const wages = evidence.hourlyCost * (mods.wage || 1) * pay[plan.pay].factor;
  const staff = state.staff + plan.staff;
  const paidHours = base.paidPerStaff * (state.staff + plan.staff * .75);
  const capacity = paidHours * (1 - plannedTraining.time);
  const literacy = state.literacy + Number(plan.training === 'ai');
  const expertise = state.expertise + Number(plan.training === 'expert');
  const newSkills = Math.min(literacy, 3);
  const expenditure = {
    technology: selectedTech?.cost || 0, market: selectedProgram?.cost || 0,
    hiring: Math.abs(plan.staff) * (plan.staff >= 0 ? base.hireCost : base.exitCost),
    training: plannedTraining.cost * state.staff, response: reply.cost || 0,
  };
  const upfront = Object.values(expenditure).reduce((sum, value) => sum + value, 0);
  const profile = campaign.marketProfiles[state.marketProfile];
  const context = { mods, reply, year, quote, tools, markets, newSkills, expertise, wages, capacity, profile };
  const demand = simulateDemand(campaign, state, context);
  const revenue = total(demand.served, 'revenue');
  const cases = total(demand.served, 'served');
  const billableHours = total(demand.served, 'used');
  const programAccess = demand.served.reduce((sum,line)=>sum+(line.affordable ? line.served : 0),0);
  const coreCases = demand.served[0].served;
  const feeFactor = (mods.aiFee || 1) * (.975 ** (year - 1));
  const expenses = {
    payroll: paidHours * wages,
    premises: base.overhead * mode.overhead + Math.max(0, staff - 5) * 8500,
    delivery: cases * base.caseCost,
    software: total(tools, 'license') * feeFactor + total(demand.served, 'aiSpend'),
    programs: total(markets, 'upkeep'),
  };
  const operating = Object.values(expenses).reduce((sum, value) => sum + value, 0);
  const profit = revenue - operating - upfront;
  const cash = state.cash + profit;
  const unserved = Math.max(0, demand.company.requests - cases);
  const fill = cases / Math.max(demand.company.requests, 1);
  const expertCredit = Math.min(expertise, 3);
  const expectedTrust = 78 + expertCredit * 3 + (quote.premium > 0 ? 4 : 0) +
    total(tools, 'quality') * .65 + (plan.pay === 'competitive' ? 2 : 0) +
    (tools.length ? (mods.aiTrust || 0) + (reply.aiTrust || 0) : 0);
  const satisfaction = clamp(state.satisfaction * .3 + expectedTrust * .7 - (1 - fill) * 29, 25, 99);
  const access = programAccess + (demand.corePrice <= .85 * base.price ? coreCases : 0);
  const prior = state.history.at(-1);
  return {
    year, event: event.id, reply: plan.reply, revenue, profit, operating, cash, upfront, expenditure, expenses,
    staff, paidHours, capacity, billableHours, wages, recruitment, literacy, expertise, cases, unserved, coreCases,
    access, satisfaction, price: demand.corePrice, coreHours: demand.coreHours, adoption: demand.adoption,
    aiFee: demand.aiFee, rivalPrice: demand.rivalPrice, company: demand.company, district: demand.district,
    share: coreCases / Math.max(1, demand.district.coreRequests), quote: quote.id,
    technology: selectedTech?.id || '', program: selectedProgram?.id || '', toolCount: tools.length,
    premise: staff >= 13 || markets.length >= 3 ? 2 : staff >= 8 || markets.length >= 1 ? 1 : 0,
    interest: demand.served.map(({ id, name, requests, served, price }) => ({ id, name, requests, served, price })),
    warning: cash < 0 ? 'bankrupt' : cash < 90000 ? 'reserve' : unserved > cases * .19 ? 'capacity' : '',
    trouble: cash < 90000 || Boolean(prior?.trouble),
  };
}

function simulateDemand(campaign, state, context) {
  const { base, evidence } = campaign;
  const { mods, reply, year, quote, tools, markets, newSkills, expertise, wages, capacity, profile } = context;
  const scope = base.districtCases * profile.size * (1.023 ** (year - 1)) * (mods.demand || 1);
  const epsilon = evidence.elasticity + (evidence.highElasticity - evidence.elasticity) *
    clamp((mods.elasticity ?? (.12 + (year - 1) * .025)) + profile.elasticityShift, 0, 1);
  const share = clamp(base.firmCases / base.districtCases + (state.satisfaction - 78) * .0014 +
    (state.literacy + state.expertise) * .0009 + (reply.share || 0), .055, .225);
  const firmBase = scope * share;
  const firmElasticity = epsilon * (quote.premium > 0 ? profile.premiumElasticity : 1);
  const rivalBase = scope - firmBase;
  const referencePrice = base.price * (1 + quote.premium);
  const referenceHours = base.hours * (quote.premium > 0 ? 1.05 : 1);
  const effectiveness = (1.65 + (year - 1) * .21 + newSkills * .17) * (mods.saving || 1);
  const tasks = evidence.taskTime.tasks.map((task, index) => ({
    ...task,
    u: 1 - tools.reduce((uncovered, tech) => uncovered * (1 - tech.reach[index]), 1),
    s: Math.min(.76, task.s * effectiveness),
  }));
  const productivity = timeEstimate({ method: 'tasks', tasks });
  const feeFactor = (mods.aiFee || 1) * (.975 ** (year - 1));
  const aiFee = (total(tools, 'unit') + (tools.length ? evidence.referenceAiCost : 0)) * feeFactor;
  const rivalRatio = 1 - clamp(.011 * (year - 1) * (mods.saving || 1) * difficulty[state.difficulty].rival, 0, .22);
  const coreInputs = [base.price, referenceHours, wages, aiFee, firmElasticity, firmBase, productivity.r];
  const coreBefore = purchase(base.price, referenceHours, wages, 0, firmElasticity, firmBase, 1, 0, referencePrice);
  const rivals = purchase(base.price, base.hours, wages, 0, epsilon, rivalBase, rivalRatio,
    clamp(.27 + 2 * (mods.rival || 0), 0, 1));
  const platform = tools.some(tool => tool.id === campaign.platformId);
  const expansion = markets.map(market => programDemand(market, context, evidence, productivity.r, { platform, aiFee, feeFactor }));
  const fixedDistrict = coreBefore.Q1 * referenceHours * productivity.r + rivals.Hfixed + total(expansion, 'fixed');
  const baseDistrict = coreBefore.Hexisting + rivals.H0 + total(expansion, 'before');
  const trust = (mods.aiTrust || 0) + (reply.aiTrust || 0);
  const trustFactor = tools.length ? 1 + Math.min(0, trust) * .023 : 1;
  const residual = rivals.Hexisting + total(expansion, 'after') - baseDistrict;
  const chosenPass = quote.id === 'covenant' ?
    covenantPass(coreInputs, coreBefore.Q1 * referenceHours * (1 - productivity.r), residual, trustFactor) : quote.pass;
  const priceRow = purchase(...coreInputs, chosenPass, quote.premium > 0 ? referencePrice : undefined);
  const trustCases = priceRow.Q1 * (trustFactor - 1);
  const core = { ...priceRow, Q1: priceRow.Q1 + trustCases, Hexisting: priceRow.Hexisting + trustCases * priceRow.h1 };

  // Switching reallocates existing customers. It never adds customers to the district's demand pool.
  const switchAt = (firm, rival) => {
    const rivalPrice = rival.P1;
    const preference = quote.premium > 0 ? .006 + profile.premiumSwitch + Math.min(expertise, 3) * .003 : 0;
    const lowPrice = (rivalPrice - firm.P1) / base.price;
    return clamp(scope * (lowPrice * .13 + preference + (mods.pressure || 0) + (mods.rival || 0) * -.13),
      -firm.Q1 * .45, rival.Q1 * .18);
  };
  const withoutSwitches = switchAt(coreBefore, { P1: base.price, Q1: rivalBase });
  const switches = switchAt(core, rivals);
  const requests = core.Q1 + switches;
  const companyBefore = (coreBefore.Q1 + withoutSwitches) * referenceHours + total(expansion, 'before');
  const companyFixed = (coreBefore.Q1 + withoutSwitches) * core.h1 + total(expansion, 'fixed');
  const companyAfter = requests * core.h1 + total(expansion, 'after');
  const districtAfter = core.Hexisting + rivals.Hexisting + total(expansion, 'after');
  const districtCaseChange = core.Q1 - coreBefore.Q1 + rivals.Q1 - rivalBase + total(expansion, 'newCases');
  const served = allocateCapacity([
    { id: 'core', name: 'Core docket', requests, price: core.P1, hours: core.h1, aiCost: aiFee },
    ...expansion,
  ], capacity);
  const district = {
    ...rebound(baseDistrict, fixedDistrict, districtAfter),
    coreRequests: core.Q1 + rivals.Q1, firmAssigned: requests, rivalAssigned: rivals.Q1 - switches,
    demand: core.Q1 + rivals.Q1 + total(expansion, 'requests'),
    beforeDemand: coreBefore.Q1 + rivalBase + total(expansion, 'baseCases'),
    newCases: districtCaseChange, priceCases: priceRow.Q1 - coreBefore.Q1 + rivals.Q1 - rivalBase + total(expansion, 'priceCases'),
    trustCases,
    newServiceCases: total(expansion, 'serviceCases'), rivalSaving: 1 - rivalRatio,
    districtCoreR: (core.Q1 * core.h1 + rivals.Q1 * rivals.h1) / (core.Q1 + rivals.Q1),
    elasticity: epsilon, pass: priceRow.saving > 0 ? chosenPass : 0, coreOriginated: priceRow.Q1 - coreBefore.Q1,
    snapshot: { h0: referenceHours, r: productivity.r, w: wages, k: aiFee, p0: referencePrice, p1: core.P1,
      q0: coreBefore.Q1, epsilon: firmElasticity, adoption: productivity.receiving },
  };
  const company = {
    ...rebound(companyBefore, companyFixed, companyAfter),
    requests: requests + total(expansion, 'requests'), coreOriginated: priceRow.Q1 - coreBefore.Q1, trustCases,
    programOriginated: total(expansion, 'newCases'), switches, switchChange: switches - withoutSwitches,
  };
  return { district, company, served, corePrice: core.P1, rivalPrice: rivals.P1, coreHours: core.h1, adoption: productivity.receiving, aiFee };
}

function purchase(P0, h0, w, k, epsilon, Q0, r, tau, price) {
  const pass = w * h0 * (1 - r) > k ? tau : 0;
  const result = calculatePurchases({ g: 0, a: 0, z: 0, h0, w, k, tau: pass * 100, P0, epsilon, Q0, M: 0 }, { r, price });
  if (!result.valid) throw new Error(result.error);
  return result;
}

function programDemand(market, context, evidence, coreRatio, { platform, aiFee, feeFactor }) {
  const { mods, reply, year, quote, wages, expertise, profile } = context;
  const multiplier = profile.portfolio * (mods.program || 1) * (mods[market.id] || 1) * (reply[market.id] || 1);
  const baseCases = market.requests * multiplier * (1.028 ** (year - 1));
  const efficiency = 1 - coreRatio;
  const ratio = 1 - efficiency * market.timeGain;
  const epsilon = market.sensitivity === 'high' ? evidence.highElasticity : (evidence.elasticity + .67);
  const pass = quote.id === 'access' ? .80 : quote.id === 'share' || quote.id === 'covenant' ? .30 : 0;
  const aiCost = aiFee + market.unitFee * feeFactor;
  const row = purchase(market.price, market.hours, wages, aiCost, epsilon, baseCases, ratio, pass);
  // Distinct buyers for the AI-enabled tier. The ceiling represents finite funded intake.
  const offerReach = clamp(efficiency * 2.4 * market.launchReach + (platform ? market.platformBonus || 0 : 0) +
    Math.min(expertise, 3) * efficiency * (market.expertiseBonus || 0), 0, 1.65);
  const serviceCases = Math.min(market.capacity - Math.min(market.capacity, row.Q1),
    market.scalable * offerReach * multiplier * profile.tier * (1.065 ** (year - 1)));
  const core = Math.min(row.Q1, market.capacity);
  const requests = core + serviceCases;
  return { id: market.id, name: market.name, affordable: Boolean(market.affordable), requests, price: row.P1, hours: row.h1, aiCost,
    fixed: row.Hfixed, before: row.H0, after: requests * row.h1, baseCases,
    newCases: requests - baseCases, priceCases: core - baseCases, serviceCases };
}

function covenantPass(inputs, saving, residual, trustFactor) {
  if (saving <= 1e-8 || purchase(...inputs, 1).saving <= 0) return 0;
  if (purchase(...inputs, 0).Hexisting * trustFactor + residual >= 0) return 0;
  if (purchase(...inputs, 1).Hexisting * trustFactor + residual <= 0) return 1;
  let lo = 0;
  let hi = 1;
  for (let step = 0; step < 40; step++) {
    const mid = (lo + hi) / 2;
    if (purchase(...inputs, mid).Hexisting * trustFactor + residual < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function allocateCapacity(lines, capacity) {
  const requestedHours = lines.reduce((total, line) => total + line.requests * line.hours, 0);
  const ration = Math.min(1, capacity / Math.max(1, requestedHours));
  return lines.map(line => {
    const served = Math.floor(line.requests * ration);
    return { ...line, served, used: served * line.hours, revenue: served * line.price, aiSpend: served * line.aiCost };
  });
}

export function rebound(before, fixed, after) {
  const saved = before - fixed;
  const raw = saved > 1e-8 ? 100 * (after - fixed) / saved : null;
  const value = raw !== null && Math.abs(raw - 100) <= 1e-7 ? 100 : raw;
  return { before, fixed, after, saved, value, net: after / before - 1, ...classify(value) };
}

export function canUnlock(item, owned, year, expertise) {
  return year >= item.year && item.needs.every(id => owned.includes(id)) && (item.expertise || 0) <= expertise;
}

export function modelLink(result) {
  const p = result.district.snapshot;
  const segment = newSegment('market', 'game-core');
  segment.name = 'Your firm’s core offer';
  segment.time.method = 'tasks';
  segment.time.tasks = [{ name: 'All core work', b: 1, u: 1, kind: 'saved', s: 1 - p.r, g: 0 }];
  Object.assign(segment.market, { h0: p.h0, w: p.w, k: p.k, P0: p.p0, Q0: p.q0, tau: result.district.pass });
  segment.demand.epsilon = p.epsilon;
  const scenario = { version: 3, name: 'AI Tycoon · Year ' + result.year + ' · Core pricing snapshot', coverage: 'selected',
    segments: [segment], M: 0, benchmarkId: segment.id, comparison: { mode: 'scenario', priceCut: .1, timeSaving: .2 } };
  return '../?' + new URLSearchParams({ scenario: serialize(scenario) }) + '#workspace';
}
