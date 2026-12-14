import { campaigns, difficulty } from './legal.mjs';
import { canUnlock, clamp, pay, setupPreview, training, years } from './economy.mjs';
import { achievements } from './progression.mjs';

export const saveKey = 'lab.ai-tycoon.save';
const version = 1;
const defaultPlan = (state) => ({ staff: 0, tech: '', program: '', pricing: state.pricing, training: 'none', pay: state.pay, reply: null });

export function randomSeed() {
  return (crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646) + 1;
}

function schedule(campaign, seed) {
  const rest = campaign.events.slice(1);
  let state = seed;
  for (let i = rest.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [campaign.events[0], ...rest].map(event => event.id);
}

export function newRun(name, level, seed, industry = 'legal') {
  if (!Object.hasOwn(campaigns, industry) || !Object.hasOwn(difficulty, level) ||
    !Number.isInteger(seed) || seed < 1 || seed > 2147483646 || typeof name !== 'string' ||
    !name.trim() || name.length > 32) throw new Error('This campaign setup is invalid.');
  const campaign = campaigns[industry];
  const regions = Object.keys(campaign.marketProfiles);
  const state = { marketProfile: regions[seed % regions.length], name: name.trim(), difficulty: level, seed, industry, cash: difficulty[level].cash,
    staff: campaign.base.staff, satisfaction: campaign.base.satisfaction, pricing: 'hold', pay: 'standard',
    history: [], log: [], tech: [], programs: [], literacy: 0, expertise: 0, awards: [],
    events: schedule(campaign, seed), pending: false };
  return { ...state, plan: defaultPlan(state) };
}

export function currentEvent(state) {
  return campaigns[state.industry].events.find(event => event.id === state.events[state.history.length]);
}

export function ended(state) {
  return state.history.length >= years || state.cash < 0;
}

export function fitPlan(state, plan) {
  const campaign = campaigns[state.industry];
  const year = state.history.length + 1;
  const event = currentEvent(state);
  const fitted = defaultPlan(state);
  if (event.replies && Number.isInteger(plan.reply) && event.replies[plan.reply]) fitted.reply = plan.reply;
  const response = event.replies?.[fitted.reply];
  const limit = Math.max(1, difficulty[state.difficulty].hire + (response?.hires || 0) + (event.mods?.hires || 0));
  fitted.staff = clamp(Number.isInteger(plan.staff) ? plan.staff : 0,
    Math.max(-3, 1 - state.staff), Math.min(limit, campaign.base.maxStaff - state.staff));
  if (Object.hasOwn(pay, plan.pay)) fitted.pay = plan.pay;
  if (Object.hasOwn(training, plan.training) && (plan.training === 'none' || (plan.training === 'ai' ? state.literacy : state.expertise) < 3)) fitted.training = plan.training;
  const tech = campaign.tech.find(item => item.id === plan.tech);
  if (tech && !state.tech.includes(tech.id) && canUnlock(tech, state.tech, year, state.expertise)) fitted.tech = tech.id;
  const owned = fitted.tech ? [...state.tech, fitted.tech] : state.tech;
  const expertise = state.expertise + Number(fitted.training === 'expert');
  const program = campaign.programs.find(item => item.id === plan.program);
  if (program && !state.programs.includes(program.id) && canUnlock(program, owned, year, expertise)) fitted.program = program.id;
  const quote = campaign.pricing.find(item => item.id === plan.pricing);
  if (quote && (!quote.year || (year >= quote.year && owned.length))) fitted.pricing = quote.id;
  else fitted.pricing = 'hold';
  return fitted;
}

export function prepare(state, plan = state.plan) {
  const fitted = fitPlan(state, plan);
  return setupPreview(campaigns[state.industry], state, fitted, currentEvent(state));
}

export function runYear(state) {
  if (ended(state) || state.pending) throw new Error('Close the current report before running a year.');
  const event = currentEvent(state);
  const plan = fitPlan(state, state.plan);
  if (event.replies && plan.reply === null) throw new Error('Choose a response to this year’s market dispatch.');
  const report = prepare(state, plan);
  if (report.upfront > state.cash + 1e-8) throw new Error('Your opening reserve cannot cover this plan.');
  const history = [...state.history, report];
  const next = { ...state, history, log: [...state.log, plan], cash: report.cash, staff: report.staff,
    literacy: report.literacy, expertise: report.expertise, pricing: plan.pricing, pay: plan.pay,
    satisfaction: report.satisfaction, tech: plan.tech ? [...state.tech, plan.tech] : state.tech,
    programs: plan.program ? [...state.programs, plan.program] : state.programs,
    pending: true };
  report.earned = achievements.filter(item => !state.awards.includes(item.id) && item.test(report, history, next)).map(item => item.id);
  next.awards = [...state.awards, ...report.earned];
  return { ...next, plan: defaultPlan(next) };
}

export function readSave(storage) {
  const empty = { run: null, collection: [], notice: '' };
  try {
    const raw = storage.getItem(saveKey);
    if (!raw) return empty;
    if (raw.length > 15000) throw new Error('Save too large.');
    const save = JSON.parse(raw);
    if (save.version !== version || !Array.isArray(save.collection)) throw new Error('Incompatible save.');
    const collection = achievements.map(item => item.id).filter(id => save.collection.includes(id));
    if (!save.run) return { ...empty, collection };
    const { name, difficulty, seed, industry, log, plan, pending } = save.run;
    if (!Array.isArray(log) || log.length > years || typeof pending !== 'boolean' || !plan || Array.isArray(plan)) throw new Error('Invalid turn history.');
    let run = newRun(name, difficulty, seed, industry);
    for (const decision of log) {
      if (ended(run) || !decision || !samePlan(fitPlan(run, decision), decision)) throw new Error('Invalid saved decision.');
      run = runYear({ ...run, pending: false, plan: decision });
    }
    if (pending && !log.length) throw new Error('Missing report.');
    if (!ended(run) && !samePlan(fitPlan(run, plan), plan)) throw new Error('Invalid staged turn.');
    return { run: { ...run, pending, plan }, collection: [...new Set([...collection, ...run.awards])], notice: '' };
  } catch {
    return { ...empty, notice: 'Your saved campaign could not be opened. You can start a fresh firm.' };
  }
}

function samePlan(expected, actual) {
  return Object.keys(expected).every(key => Object.hasOwn(actual, key) && actual[key] === expected[key]);
}

export function writeSave(storage, run, collection) {
  const record = run && { name: run.name, difficulty: run.difficulty, seed: run.seed, industry: run.industry,
    log: run.log, plan: run.plan, pending: run.pending };
  try {
    storage.setItem(saveKey, JSON.stringify({ version, run: record, collection }));
    return true;
  } catch {
    return false;
  }
}
