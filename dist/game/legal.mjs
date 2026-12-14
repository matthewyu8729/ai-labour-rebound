const { central } = globalThis.LawyerData;
const { elasticityEstimate, timeEstimate } = globalThis.ScenarioModel;
const external = central.segments.find(segment => segment.id === 'external');
const sensitivity = globalThis.LawyersModel.preset('high').segments.find(segment => segment.id === 'external');

// The occupation-level calibration anchors the sandbox. Technology reach and future improvement are game rules.
export const evidence = {
  hourlyCost: external.market.w,
  typicalPass: external.market.tau,
  elasticity: elasticityEstimate(external.demand).epsilon,
  highElasticity: elasticityEstimate(sensitivity.demand).epsilon,
  centralSaving: timeEstimate(external.time).saved,
  referenceAiCost: external.market.k,
  taskTime: external.time,
};

export const difficulty = {
  casual: { name: 'Casual', cash: 470000, overhead: .88, hire: 4, rival: .85, summary: 'More runway and easier recruiting.' },
  standard: { name: 'Standard', cash: 340000, overhead: 1, hire: 3, rival: 1, summary: 'A tight budget and a fair fight.' },
  expert: { name: 'Expert', cash: 235000, overhead: 1.16, hire: 2, rival: 1.16, summary: 'Lean reserves and stronger competition.' },
};

export const marketProfiles = {
  access: { name: 'Access corridor', note: 'A community referral network makes lower-cost work easier to fill.',
    size: 1.025, elasticityShift: .11, portfolio: 1.15, tier: 1.22, premiumSwitch: -.004, premiumElasticity: 1 },
  mixed: { name: 'Mixed docket', note: 'Households and small firms buy a mix of routine work and specialist advice.',
    size: 1, elasticityShift: 0, portfolio: 1, tier: 1, premiumSwitch: 0, premiumElasticity: 1 },
  established: { name: 'Established bar', note: 'Long-standing clients value a named reviewer. Funding for new service lines is scarce.',
    size: 1.025, elasticityShift: -.13, portfolio: .53, tier: .41, premiumSwitch: .019, premiumElasticity: .49 },
};

const tech = [
  { id: 'research', name: 'Legal Research AI', icon: 'search', year: 1, needs: [], cost: 48000, license: 8500, unit: 3,
    reach: [.12, .85, .38, 0, .03, .2, .07], quality: 1, lane: 'Analysis',
    text: 'Find precedents and compare authorities faster. A lawyer signs off on the results.' },
  { id: 'intake', name: 'Smart Client Intake', icon: 'inbox', year: 1, needs: [], cost: 51000, license: 7900, unit: 3,
    reach: [.05, .02, .06, .46, .02, .72, .18], quality: 0, lane: 'Delivery',
    text: 'Route enquiries and collect documents before the first meeting. Opens the Community Desk.' },
  { id: 'analysis', name: 'Case Intelligence', icon: 'spark', year: 3, needs: ['research'], cost: 117000, license: 19000, unit: 7,
    reach: [.38, .48, .74, .15, .4, .12, .18], quality: 2, lane: 'Analysis',
    text: 'Organize case files and test arguments before review. Adds a recurring computing bill.' },
  { id: 'drafting', name: 'Document Drafting', icon: 'file', year: 2, needs: ['intake'], cost: 86000, license: 13500, unit: 5,
    reach: [.64, .58, .16, .13, .17, .43, .25], quality: 1, lane: 'Delivery',
    text: 'Draft routine paperwork for human review. Enables a small-business subscription.' },
  { id: 'review', name: 'Contract Review', icon: 'shield', year: 4, needs: ['drafting'], cost: 128000, license: 22000, unit: 6,
    reach: [.8, .22, .47, .1, .04, .18, .29], quality: 2, lane: 'Delivery',
    text: 'Spot clauses and route unusual terms to specialists. Opens the Compliance Lab.' },
  { id: 'platform', name: 'Self-Service Platform', icon: 'network', year: 5, needs: ['intake', 'drafting'], cost: 186000, license: 30500, unit: 8,
    reach: [.24, .3, .24, .67, .08, .68, .52], quality: 0, lane: 'Delivery',
    text: 'Scale the Community Desk and subscription service. Specialist cases still require a human.' },
  { id: 'workflow', name: 'Firmwide Orchestration', icon: 'chip', year: 7, needs: ['analysis', 'review'], cost: 243000, license: 45500, unit: 10,
    reach: [.6, .6, .6, .56, .36, .65, .67], quality: 2, lane: 'Integration',
    text: 'Coordinate research, drafting and review across teams. The largest annual license commitment.' },
];

const programs = [
  { id: 'clinic', name: 'Community Desk', icon: 'heart', year: 2, needs: ['intake'], cost: 72000, upkeep: 24000,
    price: 785, hours: 5, requests: 85, scalable: 280, launchReach: .6, capacity: 1350, sensitivity: 'high', timeGain: 1.08, unitFee: 4, affordable: true, platformBonus: .53,
    text: 'Offer a lower-cost civil clinic. Community referrals cover part of the docket. Affordable consultations can bring in new clients.' },
  { id: 'business', name: 'Founder Retainers', icon: 'briefcase', year: 3, needs: ['drafting'], cost: 94000, upkeep: 23000,
    price: 1650, hours: 8.5, requests: 68, scalable: 165, launchReach: .48, capacity: 800, sensitivity: 'regular', timeGain: 1.08, unitFee: 8, platformBonus: .53,
    text: 'Sell recurring legal support to small firms. Templates lower delivery time and make limited-scope support viable for new buyers.' },
  { id: 'compliance', name: 'Compliance Lab', icon: 'shield', year: 4, needs: ['review'], expertise: 1, cost: 131000, upkeep: 33000,
    price: 2690, hours: 15, requests: 48, scalable: 120, launchReach: .4, capacity: 535, sensitivity: 'regular', timeGain: .55, unitFee: 8, expertiseBonus: .39,
    text: 'Build human-led compliance reviews around AI screening. A specialist signs off on every case.' },
];

export const pricing = [
  { id: 'hold', name: 'Keep fees steady', tag: 'Margin', icon: 'wallet', pass: 0, premium: 0,
    text: 'Keep any savings per case. A predictable offer that gives budget rivals room to undercut.' },
  { id: 'share', name: 'Share the savings', tag: 'Balanced', icon: 'split', pass: evidence.typicalPass, premium: 0,
    text: 'Return about a quarter of net AI savings to clients. Grow demand without giving up most of your margin.' },
  { id: 'access', name: 'Open access', tag: 'Volume', icon: 'heart', pass: 1, premium: 0,
    text: 'Return all net AI savings to clients. Volume can grow, but the team has to serve it.' },
  { id: 'premium', name: 'Human-led premium', tag: 'Specialist', icon: 'gem', pass: 0, premium: .17,
    text: 'Charge 17% more for a named human reviewer. Review adds 5% to routine case time. Expertise can win discerning clients.' },
  { id: 'covenant', name: 'District workload pact', tag: 'Cooperative', icon: 'scales', pass: 0, premium: 0, year: 4,
    text: 'Quote the fee closest to the district’s old workload, within your available savings. Requires Year 4 and an AI tool.' },
];

const events = [
  { id: 'opening', title: 'Your first docket', icon: 'briefcase', tone: 'gold', beat: 'From the district desk',
    text: 'The ink is dry on your lease. Five colleagues are waiting for their first cases, and local firms have just started experimenting with AI.',
    effect: 'Demand is steady. A careful first investment can leave room to hire later.' },
  { id: 'breakthrough', title: 'A faster reasoner lands', icon: 'spark', tone: 'violet', beat: 'Technology',
    text: 'An independent benchmark finds that a new assistant handles longer case files. Your peers are rolling it out this quarter.',
    effect: 'AI tools save more time this year. Service providers also trim their fees.', mods: { saving: 1.23, aiFee: .90, rival: .013 } },
  { id: 'pricewar', title: 'A rival breaks the rate card', icon: 'bolt', tone: 'gold', beat: 'Competition',
    text: 'A chain firm publishes a flat rate for routine work. Its ads have reached clients who never thought they could afford counsel.',
    effect: 'Rivals cut fees and win more switchers. District demand is more price-sensitive.',
    mods: { elasticity: .85, rival: .025, pressure: -.008 },
    replies: [
      { name: 'Defend the book', text: 'Spend $18k on consultations and retain more existing clients.', cost: 18000, share: .009 },
      { name: 'Keep the reserve', text: 'Keep the cash and accept tougher competition.' },
    ] },
  { id: 'clinicwave', title: 'More households seek counsel', icon: 'heart', tone: 'mint', beat: 'Legal access',
    text: 'A community coalition signs up clients who have put off getting help. It wants to partner with firms offering affordable services.',
    effect: 'Buyers are more responsive to lower fees. The Community Desk gets more enquiries.',
    mods: { elasticity: 1, clinic: 1.34 },
    replies: [
      { name: 'Host intake nights', text: 'Spend $16k to bring in more Community Desk enquiries this year.', cost: 16000, clinic: 1.22 },
      { name: 'Keep regular hours', text: 'Use the standard referral program.' },
    ] },
  { id: 'recession', title: 'Credit markets tighten', icon: 'chart', tone: 'rose', beat: 'Economy',
    text: 'Main Street businesses defer contracts and families postpone nonurgent legal work. The switchboard goes quiet.',
    effect: 'Core demand is 12% lower this year. Separate practice programs also soften.', mods: { demand: .88, program: .89, elasticity: .43 } },
  { id: 'talent', title: 'A shortage on the bar', icon: 'people', tone: 'gold', beat: 'Workforce',
    text: 'A wave of partner retirements sends experienced lawyers into short supply. Recruiters are asking for higher compensation.',
    effect: 'Payroll rates are 9% higher this year. You can recruit one fewer person.',
    mods: { wage: 1.09, hires: -1 },
    replies: [
      { name: 'Pay for recruiting', text: 'Spend $20k to restore one recruitment slot.', cost: 20000, hires: 1 },
      { name: 'Use your current network', text: 'Keep cash and work with a smaller hiring pool.' },
    ] },
  { id: 'audit', title: 'A bad citation makes news', icon: 'alert', tone: 'rose', beat: 'Reliability',
    text: 'Another firm filed a brief with an invented citation. Clients want proof that tools are being used with care.',
    effect: 'Supervision trims AI time savings, and AI users face extra scrutiny.',
    mods: { saving: .81, aiTrust: -7 },
    replies: [
      { name: 'Bring in an auditor', text: 'Spend $24k to restore most of the trust penalty.', cost: 24000, aiTrust: 6 },
      { name: 'Review in house', text: 'Use the existing review process and keep the reserve.' },
    ] },
  { id: 'standards', title: 'The bar updates its standards', icon: 'scales', tone: 'violet', beat: 'Regulation',
    text: 'The district requires documented review for AI-assisted advice. Small businesses also start asking about their own oversight obligations.',
    effect: 'More review time for AI users. Compliance Lab enquiries rise by 35%.',
    mods: { saving: .92, compliance: 1.35 } },
  { id: 'cheap', title: 'Compute prices fall', icon: 'chip', tone: 'mint', beat: 'Technology',
    text: 'A wave of new providers drives inference costs down. Legal vendors renegotiate license terms across the district.',
    effect: 'AI subscriptions and per-case fees fall 28% for this year.', mods: { aiFee: .72 } },
  { id: 'mainstreet', title: 'Main Street incorporates', icon: 'building', tone: 'mint', beat: 'New demand',
    text: 'A cluster of small businesses opens nearby. Founders want affordable help with agreements they used to write themselves.',
    effect: 'Routine demand and retainer interest grow. More buyers compare prices.', mods: { demand: 1.06, business: 1.38, elasticity: .68 } },
];

export const campaigns = {
  legal: {
    name: 'Legal services', icon: 'scales', location: 'Meridian District', title: 'Open a law firm.',
    intro: 'Start with five colleagues and a local docket. AI can speed up routine legal work. The district has plenty of unmet need, but only some clients can pay for a new service.',
    base: { staff: 5, firmCases: 520, districtCases: 4800, price: 1960, hours: 12, paidPerStaff: 1500,
      overhead: 65000, caseCost: 75, hireCost: 12500, exitCost: 15500, satisfaction: 78, maxStaff: 30 },
    tech, programs, pricing, events, evidence, marketProfiles, platformId: 'platform',
  },
};

export const industryPreviews = [
  { name: 'Software engineering', icon: 'code' }, { name: 'Graphic design', icon: 'pen' },
  { name: 'Customer service', icon: 'people' }, { name: 'Translation', icon: 'globe' },
];
