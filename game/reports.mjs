import { campaigns, difficulty, evidence } from './legal.mjs';
import { modelLink, years } from './economy.mjs';
import { achievements, ending, score } from './progression.mjs';
import { icon, seal } from './art.mjs';
import { button, change, districtBars, escape, money, num, one, pct, shortMoney, signed, signedMoney, trendChart } from './present.mjs';

const resultFigures = (row) => [
  ['Revenue', shortMoney(row.revenue), 'wallet', 'gold', money(row.revenue), row.revenue, 'money'],
  ['Profit after investment', signedMoney(row.profit), 'chart', row.profit < 0 ? 'rose' : 'mint', money(row.profit), row.profit, 'signed'],
  ['Cases served', num(row.cases), 'briefcase', 'violet', `Of ${num(row.company.requests)} requested`, row.cases, 'number'],
  ['Paid human hours', num(row.paidHours), 'hourglass', 'blue', `${num(row.billableHours)} hours used on cases`, row.paidHours, 'number'],
];

function resultSummary(row, prior, starting) {
  const paragraphs = [];
  if (row.company.switchChange > 8) paragraphs.push(`Your offer won about ${num(row.company.switchChange)} additional cases from rivals compared with the same year without AI.`);
  else if (row.company.switchChange < -8) paragraphs.push(`Rival offers pulled about ${num(-row.company.switchChange)} additional cases away from your firm compared with the same year without AI.`);
  if (row.company.coreOriginated >= 2) paragraphs.push(`Your core fee led to about ${num(row.company.coreOriginated)} extra purchases across your original customer pool.`);
  if (row.company.trustCases < -2) paragraphs.push(`After the AI reliability story, about ${num(-row.company.trustCases)} core enquiries went away.`);
  if (row.company.programOriginated >= 2) paragraphs.push(`Your practice lines drew about ${num(row.company.programOriginated)} additional requests compared with the same year without AI.`);
  if (row.unserved >= 7) paragraphs.push(`Your team left about ${num(row.unserved)} requested cases unserved. Those cases brought in no revenue.`);
  if (row.billableHours / row.capacity < .82 && row.unserved < 7) {
    paragraphs.push(`The docket used ${num(row.billableHours / row.capacity * 100)}% of the time available for cases.`);
  }
  const staffChange = row.staff - (prior?.staff ?? starting);
  if (staffChange) paragraphs.push(`Your firm ended the year with ${num(Math.abs(staffChange))} ${staffChange>0?'more':'fewer'} ${Math.abs(staffChange)===1?'employee':'employees'}.`);
  const additions = row.technology || row.program;
  if (!paragraphs.length) paragraphs.push(additions ?
    'Your investment is now operating. Its ongoing costs will appear in next year’s plan.' :
    'You carried the strategy forward. Next year’s market dispatch may change the opportunities on your docket.');
  return paragraphs;
}

function driverList(row) {
  const district = row.district;
  return `<dl class="data-list">
    <div><dt>Citywide cases from price changes</dt><dd>${signed(district.priceCases)}</dd></div>
    <div><dt>Cases in newly viable service tiers</dt><dd>${signed(district.newServiceCases)}</dd></div>
    ${Math.abs(district.trustCases) >= .5 ? `<div><dt>Lost enquiries after the AI reliability event</dt><dd>${signed(district.trustCases)}</dd></div>` : ''}
    <div><dt>Net district cases vs. no AI</dt><dd>${signed(district.newCases)}</dd></div>
    <div><dt>Your firm’s additional wins from or losses to rivals vs. no AI</dt><dd>${signed(row.company.switchChange)}</dd></div>
    <div><dt>Your firm’s required hours at projected demand</dt><dd>${num(row.company.after)} h</dd></div>
    <div><dt>Your firm’s hours used on delivered cases</dt><dd>${num(row.billableHours)} h</dd></div>
  </dl>`;
}

function districtPanel(row) {
  const value = row.district.value;
  return `<section class="district-result">
    <div class="panel-head"><h3>District workload</h3><span>Required human hours</span></div>
    ${districtBars(row)}
    <p class="work-reading ${row.district.tone}"><strong>${value===null?'No initial time saving':escape(row.district.label)}</strong>
    <span>${value===null ? 'The rebound percentage needs a time saving to compare.' :
      `${value < 0 ? `Demand losses cut required time by a further ${one(-value)}% of the initial saving.` : `${one(value)}% of initially saved hours returned.`} ${Math.abs(row.district.net) < .00001 ? 'Required time returned to baseline.' : `Total required time ${row.district.net>0?'rose':'fell'} ${pct(Math.abs(row.district.net))} versus the same year without AI.`}`}</span></p>
    <details class="report-details"><summary>Where the cases came from</summary>${driverList(row)}
      <p>District hours follow the same customer mix in each comparison. Switches between firms move a case without creating district demand.</p>
    </details>
  </section>`;
}

function earnedBadges(row) {
  return row.earned.length ? `<section class="earned"><h3>New achievements</h3><div>
    ${achievements.filter(badge=>row.earned.includes(badge.id)).map(badge=>`<div>${seal(badge.icon,badge.tone)}<span><b>${badge.name}</b><small>${badge.text}</small></span></div>`).join('')}
  </div></section>` : '';
}

export function annual(run) {
  const row = run.history.at(-1);
  const campaign = campaigns[run.industry];
  const prior = run.history.at(-2);
  const discovered = row.earned.includes('jevons');
  const isFinal = row.year === years || row.cash < 0;
  const event = campaign.events.find(event=>event.id===row.event);
  const news = resultSummary(row,prior,campaign.base.staff);
  const headline = row.cash < 0 ? 'The reserve runs out' : discovered ? 'Less time per case. More work.' : row.profit < 0 ? 'A year in the red' : 'The books are closed';
  return `<div class="annual-report">
    <div class="result-hero ${discovered?'discovery':row.profit<0?'loss':''}">
      ${discovered ? `<div class="discovery-icon">${seal('spark','gold')}</div>` : ''}
      <p class="eyebrow">${discovered ? 'Economic discovery' : 'Annual close'} · Year ${row.year}</p>
      <h2 id="dialog-title">${headline}</h2>
      <p>${discovered ? 'AI cut the time needed for a core case. New requests more than made up the hours saved across the district.' :
        row.cash<0 ? 'The firm ended the year with a cash deficit.' :
        `${escape(run.name)} closed with ${money(row.cash)} in reserves.`}</p>
    </div>
    ${discovered ? `<div class="discovery-note"><strong>You discovered Jevons paradox.</strong> When greater efficiency creates enough demand, the total resource required can rise.
      <div class="discovery-figures">
        <span><b>${change(row.coreHours,row.district.snapshot.h0)}</b><small>Core hours per case</small></span>
        <span><b>${change(row.district.demand,row.district.beforeDemand)}</b><small>District cases</small></span>
        <span><b>${signed(row.district.net,pct)}</b><small>District hours</small></span>
      </div></div>` : ''}
    <div class="result-figures">${resultFigures(row).map(([label,val,symbol,tone,detail,value,format])=>`<div class="${tone}">${icon(symbol,19)}<span>${label}</span><b title="${escape(detail)}" data-count="${value}" data-format="${format}">${val}</b></div>`).join('')}</div>
    <div class="annual-split">
      <section class="debrief"><h3>What moved the firm</h3>
        <ul>${news.map(text=>`<li>${text}</li>`).join('')}</ul>
        <dl class="data-list"><div><dt>Hours per core case</dt><dd>${one(row.coreHours)} h</dd></div>
          <div><dt>Team at close</dt><dd>${num(row.staff)}</dd></div>
          <div><dt>Client satisfaction</dt><dd>${num(row.satisfaction)}/100</dd></div>
          <div><dt>Lower-cost cases served</dt><dd>${num(row.access)}</dd></div></dl>
        <small class="debrief-event">${icon(event.icon,15)} ${event.title}</small>
      </section>
      ${districtPanel(row)}
    </div>
    ${earnedBadges(row)}
    <div class="modal-actions">${button('Economic assumptions','economics',{style:'quiet',symbol:'info'})}
      ${button(isFinal?'View campaign report':'Next year','next',{style:'primary',symbol:'play'})}</div>
  </div>`;
}

function ledgers(row) {
  const costs = [
    ['Payroll', row.expenses.payroll], ['Premises and overhead', row.expenses.premises],
    ['Delivery costs', row.expenses.delivery], ['Software and AI fees', row.expenses.software],
    ['Practice programs', row.expenses.programs], ['Upfront investments and decisions', row.upfront],
  ];
  return `<details class="report-details"><summary>Year ${row.year} income and costs</summary><dl class="data-list">
    <div><dt>Revenue</dt><dd>${money(row.revenue)}</dd></div>
    ${costs.map(([name,cost])=>`<div><dt>${name}</dt><dd>−${money(cost)}</dd></div>`).join('')}
    <div><dt>Net profit</dt><dd>${money(row.profit)}</dd></div><div><dt>Cash at close</dt><dd>${money(row.cash)}</dd></div></dl></details>`;
}

function yearTable(history) {
  return `<details class="report-details"><summary>Year-by-year figures</summary><div class="table-wrap" tabindex="0" aria-label="Scrollable campaign figures">
    <table><thead><tr><th scope="col">Year</th><th scope="col">Revenue</th><th scope="col">Profit</th><th scope="col">Cases</th><th scope="col">Staff</th>
      <th scope="col">Paid hours</th><th scope="col">AI reach</th><th scope="col">District rebound</th></tr></thead>
    <tbody>${history.map(row=>`<tr><th scope="row">${row.year}</th><td>${money(row.revenue)}</td><td>${money(row.profit)}</td>
      <td>${num(row.cases)}</td><td>${row.staff}</td><td>${num(row.paidHours)}</td><td>${pct(row.adoption)}</td>
      <td>${row.district.value===null?'—':one(row.district.value)+'%'}</td></tr>`).join('')}</tbody></table></div></details>`;
}

function graphs(history) {
  return `<div class="reports-grid">
    ${trendChart('Revenue and profit',history,[{name:'Revenue',value:r=>r.revenue},{name:'Net profit',value:r=>r.profit}],shortMoney)}
    ${trendChart('District response to AI',history,[
      {name:'Firm time per core case',value:r=>100*r.coreHours/r.district.snapshot.h0},
      {name:'District cases',value:r=>100*r.district.demand/r.district.beforeDemand},
      {name:'District required hours',value:r=>100*r.district.after/r.district.before},
    ],num,100)}
    </div><details class="report-details more-charts"><summary>Cases, firm hours, AI reach and market share</summary><div class="reports-grid">
    ${trendChart('Cases your firm served',history,[{name:'All cases',value:r=>r.cases},{name:'Lower-cost cases',value:r=>r.access}],num)}
    ${trendChart('Firm human hours',history,[{name:'Paid',value:r=>r.paidHours},{name:'Required by demand',value:r=>r.company.after}],num)}
    ${trendChart('AI reach',history,[{name:'Core work touched by AI',value:r=>100*r.adoption}],x=>num(x)+'%')}
    ${trendChart('Core market share',history,[{name:'Firm share of requested core cases',value:r=>100*r.share}],x=>one(x)+'%')}
  </div></details>${yearTable(history)}`;
}

export function reports(run, chosenYear) {
  if (!run.history.length) return `<div class="deck-head"><div><p class="eyebrow">Firm records</p><h2 tabindex="-1">Reports</h2></div></div>
    <div class="empty-report">${seal('chart','violet')}<h3>Waiting for your first close</h3>
    <p>Run year one to track profit, capacity, cases and how the district responds to your decisions.</p>
    ${button('Review year 1','review',{style:'secondary',symbol:'play'})}</div>`;
  const selected = run.history[chosenYear-1] || run.history.at(-1);
  return `<div class="deck-head options-head"><div><p class="eyebrow">Firm records</p><h2 tabindex="-1">Reports</h2><p>Compare years, drill into the cash ledger, or open the research model.</p></div></div>
    <label class="year-review" for="report-year"><span>Inspect year</span><select id="report-year">${run.history.map(row=>`<option value="${row.year}" ${row.year===selected.year?'selected':''}>Year ${row.year}</option>`).join('')}</select></label>
    ${districtPanel(selected)}${ledgers(selected)}
    <div class="report-links">${button('Economic assumptions','economics',{style:'secondary',symbol:'info'})}<a class="link-btn" href="${escape(modelLink(selected))}">Open core scenario in the Lab</a></div>
    ${graphs(run.history)}`;
}

export function campaignReport(run) {
  const row = run.history.at(-1);
  const summary = ending(run);
  const result = score(run.history,run);
  const discovery = run.history.find(record=>record.earned.includes('jevons'));
  const first = run.history[0];
  const bankrupt = row.cash < 0;
  const worst = Object.entries({ ...row.expenses, investments:row.upfront }).sort((a,b)=>b[1]-a[1])[0];
  const labels={payroll:'Payroll',premises:'Premises',delivery:'Delivery costs',software:'Software',programs:'Practice programs',investments:'Upfront decisions'};
  return `<main id="main-content" class="campaign-report" tabindex="-1">
    <div class="campaign-hero ${bankrupt?'loss':''}">
      ${seal(bankrupt?'alert':'trophy',bankrupt?'rose':'gold')}
      <div><p class="eyebrow">${bankrupt?`Campaign closed in year ${row.year}`:'Ten-year campaign complete'} · ${difficulty[run.difficulty].name}</p>
        <h1>${summary.title}</h1><p><strong>${escape(run.name)}</strong> · ${summary.text}</p></div>
      <div class="campaign-score"><span>Final score</span><b>${result.total}<small>/100</small></b></div>
    </div>
    ${bankrupt ? `<div class="banner rose bankruptcy"><b>${money(-row.cash)} cash shortfall</b>
      <p>${labels[worst[0]]} was the largest cost in your closing year at ${money(worst[1])}. The firm brought in ${money(row.revenue)} against ${money(row.operating+row.upfront)} of spending.
      ${row.unserved > 8 ? `About ${num(row.unserved)} case requests went unserved.` : 'Review your first-year commitments before starting again.'}</p></div>`:''}
    <div class="ending-facts">
      <div><small>Cash at close</small><b>${shortMoney(row.cash)}</b><span>${signedMoney(result.net)} cumulative profit</span></div>
      <div><small>Revenue growth</small><b>${row.year>1?change(row.revenue,first.revenue):'—'}</b><span>Last year vs. year 1</span></div>
      <div><small>Cases served</small><b>${num(result.served)}</b><span>${num(result.access)} lower-cost cases</span></div>
      <div><small>Year-end staff</small><b>${row.staff}</b><span>${signed(row.staff-campaigns[run.industry].base.staff)} vs. opening team</span></div>
      <div><small>Annual paid hours</small><b>${num(row.paidHours)}</b><span>${change(row.paidHours,campaigns[run.industry].base.staff*campaigns[run.industry].base.paidPerStaff)} vs. founding payroll</span></div>
      <div><small>Core hours per case</small><b>${one(row.coreHours)}</b><span>${pct(1-row.coreHours/row.district.snapshot.h0)} saved · ${pct(row.adoption)} AI reach</span></div>
    </div>
    <section class="campaign-section ending-split">
      ${districtPanel(row)}
      <section class="score-breakdown"><h2>How you scored</h2>
        <dl class="data-list"><div><dt>Financial performance</dt><dd>${result.finance}/50</dd></div>
          <div><dt>Cases served and client satisfaction</dt><dd>${result.client}/30</dd></div>
          <div><dt>Growth, access and investments</dt><dd>${result.growth}/20</dd></div></dl>
        <details class="report-details"><summary>Scoring formula</summary>
          <p>Finance starts at 18, gains 1 point per $65,000 in cumulative profit, and is capped at 50. Client outcomes award up to 20 for serving requests and 10 for final satisfaction. Growth awards up to 8 for annual volume growth, 7 for lower-cost cases, and 5 for new practice lines and training. Bankruptcy caps the score at 39.</p>
        </details>
        <p>${run.awards.length} campaign achievements earned.${discovery ? ` You discovered district backfire in Year ${discovery.year}.` : ''}</p>${button('View achievements','cabinet',{style:'quiet',symbol:'trophy'})}
      </section>
    </section>
    <div class="ending-actions">${button('Play again','setup',{style:'primary',symbol:'play'})}
      ${button('Replay this seed','replay',{style:'secondary'})}${button('Copy results','share',{style:'secondary',symbol:'copy'})}
      ${button('Economic assumptions','economics',{style:'secondary',symbol:'info'})}
      <a class="link-btn" href="${escape(modelLink(row))}">Open core scenario in the Lab</a><a class="link-btn" href="../#workspace">Return to research</a></div>
    <p class="share-status" id="share-status" role="status"></p>
    <section class="campaign-section"><div class="panel-head"><h2>Campaign history</h2><span>Market seed ${run.seed}</span></div>${graphs(run.history)}</section>
  </main>`;
}

export function cabinet(collection, run) {
  return `<p class="eyebrow">Achievement cabinet</p><h2 id="dialog-title">${collection.length} of ${achievements.length} badges collected</h2>
    <p class="modal-intro">Badges carry over between campaigns on this browser. Try new strategies to fill the cabinet.</p>
    <div class="badge-list">${achievements.map(badge=>{
      const collected=collection.includes(badge.id);
      return `<article class="${collected?'collected':''}">${seal(badge.icon,badge.tone,!collected)}<div><h3>${badge.name}</h3><p>${badge.text}</p>
        <small>${run?.awards.includes(badge.id)?'Earned this campaign':collected?'Collected':'Locked'}</small></div></article>`;
    }).join('')}</div><div class="modal-actions">${button('Done','dismiss',{style:'primary'})}</div>`;
}

export function economics(row, returnTo) {
  const snapshot = row?.district.snapshot;
  return `<p class="eyebrow">Human Labour Rebound Lab</p><h2 id="dialog-title">Behind the simulation</h2>
    <p class="modal-intro">The game applies the Lab’s time-saving, pricing and workload equations to a fictional district. All outcomes are illustrative. Forecasting future employment requires additional evidence and a different model.</p>
    ${snapshot ? `<section class="model-snapshot"><h3>Year ${row.year} · Core case inputs</h3><dl class="data-list">
      <div><dt>Human hours per case</dt><dd>${one(snapshot.h0)} → ${one(row.coreHours)}</dd></div><div><dt>Cost savings passed through</dt><dd>${pct(row.district.pass)} of net cost savings</dd></div>
      <div><dt>Core fee</dt><dd>${money(snapshot.p0)} → ${money(snapshot.p1)}</dd></div>
      <div><dt>Core price elasticity for this offer</dt><dd>${snapshot.epsilon.toFixed(2)}</dd></div>
      <div><dt>Employer cost per paid hour</dt><dd>${money(row.wages)}</dd></div>
      <div><dt>Variable AI fees per case</dt><dd>${money(row.aiFee)}</dd></div>
      <div><dt>Core work touched by AI</dt><dd>${pct(row.adoption)}</dd></div></dl>
      <a href="${escape(modelLink(row))}">Open the core-price experiment in the Lab</a>
      <p>The Lab link uses your firm’s core offer and its price-eligible buyers. Competitors, switches, capacity and new practice lines live in the game.</p></section>` : ''}
    <details class="report-details" open><summary>What the research supplies</summary>
      <p>The U.S. Lawyers study supplies task weights and conditional time savings, an employer cost of ${money(evidence.hourlyCost)} per hour, and a ${pct(evidence.typicalPass)} central pass-through assumption. Its lower and higher price-response assumptions anchor a fictional district market. The occupation study’s central external segment saves ${pct(evidence.centralSaving)} of labour at fixed output.</p>
      <p>The central and higher buyer scenarios correspond to elasticities of ${evidence.elasticity.toFixed(3)} and ${evidence.highElasticity.toFixed(3)}. Both use judgmental buyer inputs. The Justice Gap study describes unmet civil legal need. In the game, a separate finite pool represents clients who can buy an affordable offer.</p>
      <p><a href="../occupations/lawyers/">U.S. Lawyers calibration</a> · <a href="https://justicegap.lsc.gov/resource/executive-summary/" target="_blank" rel="noopener">LSC Justice Gap study</a></p>
    </details>
    <details class="report-details"><summary>How the district comparison works</summary>
      <p>Time per case is the weighted sum of task time remaining after AI. A tool reaches a share of work, and multiple tools overlap. The shared Lab equation multiplies baseline purchases by the price ratio raised to negative price elasticity. Only positive cost savings can lower fees through pass-through.</p>
      <p>The three district bars use the same year, commercial conditions, practice decisions and existing customer pools. The first holds AI off, the second applies efficiency to the old docket, and the third allows purchase and new-service responses. The third can also lose cases after a trust shock. Rebound is hours restored divided by hours initially saved. A workload pact seeks the fee closest to full rebound within the savings available to pass on.</p>
      <p>Transfers between firms redistribute cases. The district calculation holds the mix of core customers across providers fixed, so transfers alone cannot trigger a discovery. District hours count required work in modelled commercial services. They exclude in-house legal departments and government employment.</p>
    </details>
    <details class="report-details"><summary>What is set for gameplay</summary>
      <p>Firm budgets, salaries above the base hourly anchor, paid time, prices, competitor rules, the seed’s local market profile, demand growth, adoption schedules, tech effects, events, market capacities and scoring are invented for the campaign. Practice-line baseline purchases are kept separate from core purchases. The game counts additional AI-enabled tiers once. The lower-cost tally includes Community Desk cases and ordinary core cases sold for 85% or less of the starting core fee.</p>
      <p>The firm pays for staffed hours and has fewer productive hours when staff are in training. Hiring brings 75% of a year’s capacity in the first year. Departing staff still use 25% of the year. The firm allocates hours across requested cases, bills completed whole cases and receives those bills as cash at year-end.</p>
    </details>
    <div class="modal-actions">${returnTo?button('Return to year close','annual',{style:'primary'}):button('Done','dismiss',{style:'primary'})}</div>`;
}

export function help() {
  return `<p class="eyebrow">Founder’s handbook</p><h2 id="dialog-title">How to play</h2>
    <p class="modal-intro">Keep a law firm solvent for ten years. Choose the kind of practice you want to run.</p>
    <ol class="help-steps">
      <li>${seal('radio','gold')}<div><b>Read the Market wire</b><p>See what changed and reply when a dispatch offers a choice.</p></div></li>
      <li>${seal('chip','violet')}<div><b>Set your strategy</b><p>Choose tools, staffing, fees or new services. You can run a year without buying anything.</p></div></li>
      <li>${seal('wallet','mint')}<div><b>Review and run the year</b><p>Check opening costs, case capacity and projected cash before committing. A cash deficit closes the firm.</p></div></li>
      <li>${seal('chart','blue')}<div><b>Read the year-end report</b><p>See who got served, where new work came from, and how much human time it took. Adapt your plan for the next year.</p></div></li>
    </ol>
    <p class="hint">Your campaign and unlocked badges save automatically in this browser.</p>
    <div class="modal-actions">${button('Done','dismiss',{style:'primary'})}</div>`;
}
