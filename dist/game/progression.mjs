import { clamp, years } from './economy.mjs';

export const achievements = [
  { id: 'automation', name: 'First Automation', icon: 'chip', tone: 'violet', text: 'Deploy AI in your firm.',
    test: row => Boolean(row.technology) },
  { id: 'pass', name: 'Passing It On', icon: 'split', tone: 'mint', text: 'Lower core fees by passing along AI savings.',
    test: row => row.district.pass > 0 && row.price < row.district.snapshot.p0 - 1 },
  { id: 'volume', name: 'Market Explosion', icon: 'bolt', tone: 'gold', text: 'Generate 350 additional district cases in one year through AI-related demand.',
    test: row => row.district.newCases >= 350 },
  { id: 'hidden', name: 'Hidden Opportunity', icon: 'heart', tone: 'mint', text: 'Serve at least 70 Community Desk cases in a year.',
    test: row => row.interest.some(item => item.id === 'clinic' && item.served >= 70) },
  { id: 'complement', name: 'Better Together', icon: 'network', tone: 'violet', text: 'Serve 40 specialist compliance cases in a year.',
    test: row => row.interest.some(item => item.id === 'compliance' && item.served >= 40) },
  { id: 'jobs', name: 'Job Creator', icon: 'people', tone: 'gold', text: 'Grow your firm to at least ten people.',
    test: row => row.staff >= 10 },
  { id: 'access', name: 'Access for All', icon: 'globe', tone: 'mint', text: 'Serve 500 lower-cost cases across one campaign.',
    test: (row, records) => sum(records, 'access') >= 500 },
  { id: 'leader', name: 'Market Leader', icon: 'chart', tone: 'violet', text: 'Serve 17% of the district’s core docket in a year.',
    test: row => row.share >= .17 },
  { id: 'jevons', name: 'The Jevons Effect', icon: 'spark', tone: 'gold', text: 'Discover district-wide backfire from AI-related demand.',
    test: row => isDiscovery(row) },
  { id: 'trap', name: 'The Efficiency Trap', icon: 'hourglass', tone: 'rose', text: 'See district labour requirements fall by 6% or more below the no-AI baseline.',
    test: row => row.district.saved > 0 && row.district.net <= -.06 },
  { id: 'odds', name: 'Against All Odds', icon: 'shield', tone: 'mint', text: 'Rebuild $240k of runway after falling below $90k.',
    test: row => row.trouble && row.cash >= 240000 },
  { id: 'mastermind', name: 'Economic Mastermind', icon: 'trophy', tone: 'gold', text: 'Finish the campaign with a score of at least 78.',
    test: (row, records, state) => row.year === years && row.cash >= 0 && score(records, state).total >= 78 },
];

const sum = (records, key) => records.reduce((value, result) => value + result[key], 0);

export function isDiscovery(result) {
  const district = result.district;
  return district.tone === 'backfire' && district.newCases > 0 && result.coreHours < district.snapshot.h0;
}

export function score(records, state) {
  const last = records.at(-1);
  const first = records[0];
  const net = sum(records, 'profit');
  const access = sum(records, 'access');
  const served = sum(records, 'cases');
  const saturation = records.reduce((sum, row) => sum + row.cases / Math.max(1, row.company.requests), 0) / records.length;
  const finance = Math.round(clamp(18 + net / 65000, 0, 50));
  const client = Math.round(20 * saturation + 10 * last.satisfaction / 100);
  const growth = Math.round(clamp((last.cases / Math.max(1, first.cases) - .9) * 9, 0, 8) +
    clamp(access / 180, 0, 7) + Math.min(state.programs.length * 2 + state.expertise + state.literacy, 5));
  const total = last.cash < 0 ? Math.min(39, finance + client + growth) : finance + client + growth;
  return { total, finance, client, growth, net, access, served, saturation };
}

export function ending(state) {
  const last = state.history.at(-1);
  if (last.cash < 0) return { title: 'The practice closes', text: 'The year ended with bills the firm couldn’t cover. Review what used up your reserve before reopening.' };
  const result = score(state.history, state);
  if (result.access >= 1600) return { title: 'The Accessibility Champion', text: 'You built a lower-cost practice at scale. Lower fees and referral work brought more affordable help to the district.' };
  if (last.quote === 'premium' && state.expertise >= 2) return { title: 'The Human-Centred Innovator', text: 'You invested in specialist judgement and charged for personal service. Your firm competed on expertise.' };
  if (state.history.some(isDiscovery) && last.district.tone === 'backfire') return { title: 'The Rebound Pioneer', text: 'Efficiency opened enough new work to lift demand for human time across the district.' };
  if (state.tech.length >= 5 && last.staff <= 8) return { title: 'The Automation Architect', text: 'You assembled a deep AI stack and took more of your capacity from each hour of human work.' };
  if (state.programs.length >= 2 || last.share >= .17) return { title: 'The Market Disruptor', text: 'You grew by building new service lines or taking a larger piece of the core docket. Your report shows where the cases came from.' };
  return { title: 'The Balanced Entrepreneur', text: 'You kept the firm on its feet through changing demand, rising costs and rival pressure.' };
}
