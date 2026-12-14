import { campaigns, difficulty, industryPreviews } from './legal.mjs';
import { canUnlock, pay, training, years } from './economy.mjs';
import { currentEvent } from './state.mjs';
import { dispatchArt, icon, office, seal } from './art.mjs';
import { button, change, escape, money, num, one, pct, shortMoney, signedMoney } from './present.mjs';

const departments = [
  ['hq','Headquarters','HQ','building'], ['tech','Technology','AI tools','chip'],
  ['team','Workforce','Workforce','people'], ['pricing','Pricing','Pricing','wallet'],
  ['market','Expansion','Markets','globe'], ['reports','Reports','Reports','chart'],
];
const stageNames = ['Founders’ studio', 'Partnership floor', 'Meridian chambers'];
const campaignInfo = campaigns.legal;

export function header(screen) {
  return `<header class="topbar">
    <button type="button" class="brand" data-action="home" aria-label="AI Tycoon title screen"><span class="brand-mark">${icon('mark', 27)}</span><span>AI TYCOON</span></button>
    <nav aria-label="Research and help"><a href="../#workspace">Research lab</a><a href="../occupations/lawyers/">Lawyers study</a>${button('How to play','help',{ style:'quiet',symbol:'info' })}
      ${screen === 'home' ? '' : button('Game menu','menu',{ style:'quiet top-menu',symbol:'folder' })}</nav></header>`;
}

export function landing(run, count, notice, finished) {
  return `<main id="main-content" class="title-screen" tabindex="-1">
    <picture class="title-picture"><source media="(max-width: 630px)" srcset="./assets/meridian-mobile.webp"><img class="title-art" src="./assets/meridian-night.webp" fetchpriority="high" alt=""></picture>
    <div class="title-shade"></div>
    <div class="title-content">
      <p class="eyebrow"><span></span> A game from the Human Labour Rebound Lab</p>
      <h1>AI <em>TYCOON</em></h1>
      <p class="title-sub">The Efficiency Revolution</p>
      <p class="title-copy">Build a law firm. Harness AI. See what happens to human work when legal services get faster and cheaper.</p>
      <div class="title-actions">
        ${run ? button(finished ? 'View campaign report' : 'Continue game','continue',{style:'primary',symbol:'play'}) :
          button('Start new game','setup',{style:'primary',symbol:'play'})}
        ${run ? button('Start new game','setup',{style:'secondary'}) : button('How to play','help',{style:'secondary',symbol:'info'})}
      </div>
      ${run ? `<p class="saved-label">${icon('folder', 15)} ${escape(run.name)} · ${finished ? 'Campaign closed' : `Year ${Math.min(run.history.length + Number(!run.pending),years)} of ${years}`}</p>` : ''}
      ${notice ? `<p class="banner rose" role="status">${escape(notice)}</p>` : ''}
    </div>
    <div class="title-foot"><div>${icon('scales',19)} <span>Legal services campaign</span><i></i><span>10 years</span><i></i><span>5–10 min</span></div>
      ${button('Achievements' + (count ? ` · ${count}` : ''), 'cabinet', { style: 'quiet', symbol:'trophy' })}</div>
  </main>`;
}

export function setup(run, options) {
  const choices = Object.entries(difficulty).map(([id, level]) => `<label class="difficulty-choice">
    <input type="radio" name="difficulty" value="${id}" ${options.level === id ? 'checked' : ''}>
    <span class="radio-face"><strong>${level.name}</strong><small>${level.summary}</small></span>
  </label>`).join('');
  return `<main id="main-content" class="setup-screen" tabindex="-1">
    <div class="setup-layout">
      <section class="setup-intro"><div class="setup-picture"><span class="setup-label">${icon('scales',18)} Legal services</span></div>
        <div class="setup-text"><p class="eyebrow">Meridian District</p><h1>Open a law firm.</h1>
        <p>${campaignInfo.intro}</p><a href="https://justicegap.lsc.gov/resource/executive-summary/" target="_blank" rel="noopener">Read the Justice Gap study</a></div>
      </section>
      <form id="setup-form" class="setup-form">
        <p class="eyebrow">New campaign</p><h2>File your articles</h2>
        <label class="form-label" for="firm-name">Firm name</label><input id="firm-name" name="firm" type="text" required maxlength="32"
          placeholder="e.g. Meridian Legal" value="${escape(options.name || '')}" autocomplete="off">
        <fieldset><legend>Difficulty</legend><div class="difficulty-options">${choices}</div></fieldset>
        <details class="seed-field"${options.seed ? ' open' : ''}><summary>Replay a market seed</summary>
          <label for="campaign-seed">Market seed</label><input id="campaign-seed" name="seed" type="number" min="1" max="2147483646" step="1"
            placeholder="Random by default" value="${options.seed || ''}"><small>The same seed gives the same event order.</small></details>
        ${run ? '<p class="hint">Starting a new firm replaces the current campaign. Your badge collection carries over.</p>' : ''}
        <div class="form-actions"><button class="btn primary" type="submit">${icon('play',19)}<span>Open the firm</span></button>${button('Back','home',{style:'quiet'})}</div>
      </form>
    </div>
    <section class="upcoming" aria-label="Future campaigns">
      ${industryPreviews.map(industry=>`<div>${icon(industry.icon,20)}<span>${industry.name}<small>Coming soon</small></span></div>`).join('')}
    </section>
  </main>`;
}

function hintCard(run, forecast) {
  if (forecast.upfront > run.cash) return { tone: 'rose', title: 'Plan exceeds your reserve', text: 'Reduce a purchase, change hiring or choose a cheaper event response.' };
  if (forecast.cash < 0) return { tone: 'rose', title: 'Bankruptcy projected', text: 'The plan is payable upfront, but projected receipts won’t cover the year.' };
  if (forecast.unserved > forecast.cases*.14) return { tone: 'gold', title: 'Capacity is tight', text: 'Consider hiring, a higher fee, or a tool that frees time.' };
  if (forecast.billableHours / forecast.capacity < .69) return { tone: 'violet', title: 'Space in the docket', text: 'Use spare hours for growth, training, or a smaller payroll.' };
  return { tone: 'mint', title: 'Room to operate', text: 'Your team can handle most of the projected docket.' };
}

export function alertPlan(run, forecast, event) {
  const count = Number(Boolean(run.plan.tech)) + Number(Boolean(run.plan.program)) + Number(run.plan.staff !== 0) +
    Number(run.plan.training !== 'none') + Number(run.plan.pricing !== run.pricing) + Number(run.plan.pay !== run.pay) +
    Number(run.plan.reply !== null);
  const missingReply = event.replies && run.plan.reply === null;
  return `<footer class="command"><div class="command-inner">
    <div class="command-docket">${icon('file',21)}<div><b>Year ${forecast.year} plan</b><small>${count ? `${count} decision${count===1?'':'s'} queued` : 'Continue your current strategy'}${missingReply ? ' · Reply due' : ''}</small></div></div>
    <div class="command-money"><small title="Technology, hiring and other one-off purchases">Upfront <b>${shortMoney(forecast.upfront)}</b></small>
      <small>Projected profit <b class="${forecast.profit < 0 ? 'down' : 'up'}">${signedMoney(forecast.profit)}</b></small></div>
    ${button(`Review year ${forecast.year}`,'review',{style:'primary',symbol:'play'})}
  </div></footer>`;
}

export function dispatch(event, plan, forecast, run) {
  return `<aside class="right-wing" aria-label="Yearly market dispatch and outlook">
    <section class="wire" id="market-wire" tabindex="-1">
      <div class="wire-label">${icon('radio',19)} <h2>Market wire</h2><span>Year ${forecast.year}</span></div>
      ${dispatchArt(event)}
      <div class="wire-copy"><span class="eyebrow ${event.tone}">${event.beat}</span><h3>${event.title}</h3><p>${event.text}</p><p class="wire-effect">${event.effect}</p>
      ${forecast.year===1 ? `<p class="district-brief"><strong>${campaigns[run.industry].marketProfiles[run.marketProfile].name}.</strong> ${campaigns[run.industry].marketProfiles[run.marketProfile].note}</p>` : ''}
      ${event.replies ? `<div class="replies" role="group" aria-label="Dispatch response">
        ${event.replies.map((reply,i)=>`<button type="button" data-action="reply" data-value="${i}" data-key="reply-${i}" aria-pressed="${plan.reply===i}" class="reply">
          <b>${reply.name}</b><small>${reply.text}</small></button>`).join('')}</div>` : ''}</div>
    </section>
    ${outlook(run,forecast)}</aside>`;
}

function outlook(run, forecast) {
  const signal = hintCard(run, forecast);
  return `<section class="outlook"><div class="panel-head"><h2>Plan forecast</h2><span title="Forecast under the currently staged decisions">Live</span></div>
    <dl><div><dt>Projected cases served</dt><dd>${num(forecast.cases)}</dd></div>
    <div><dt>Expected enquiries</dt><dd>${num(forecast.company.requests)}</dd></div>
    <div><dt>Projected year-end cash</dt><dd class="${forecast.cash < 0 ? 'down':''}">${shortMoney(forecast.cash)}</dd></div></dl>
    <p class="signal ${signal.tone}">${icon(signal.tone==='rose'?'alert':'info',17)}<span><strong>${signal.title}</strong><small>${signal.text}</small></span></p>
  </section>`;
}

export function playing(run, tab, forecast, event, centre) {
  const latest = run.history.at(-1);
  const campaign = campaigns[run.industry];
  const values = [
    ['Cash reserve', shortMoney(run.cash), 'wallet', run.cash < 90000 ? 'rose' : 'mint', money(run.cash)],
    ['Last profit', latest ? signedMoney(latest.profit) : '—', 'chart', latest?.profit < 0 ? 'rose' : 'gold', latest ? money(latest.profit) : 'No completed year'],
    ['Team', num(run.staff), 'people', 'violet', `${num(run.staff)} employees`],
    ['Cases served', latest ? num(latest.cases) : '—', 'briefcase', 'blue', latest ? `Last year: ${num(latest.cases)}` : 'No completed year'],
    ['AI reach', latest ? pct(latest.adoption) : '0%', 'chip', 'mint', 'Share of baseline core tasks touched by AI'],
  ];
  return `<main id="main-content" class="game-frame" tabindex="-1">
    <div class="firm-head"><div class="firm-name"><p class="eyebrow">${icon('scales',15)} ${campaign.name} <i></i> ${campaign.marketProfiles[run.marketProfile].name}</p><h1>${escape(run.name)}</h1></div>
      <div class="year-strip"><div><span>Campaign</span><b>Year ${forecast.year} <small>of ${years}</small></b></div>
        <ol aria-label="Campaign year ${forecast.year} of ${years}">${Array.from({length:years},(_,i)=>`<li class="${i < forecast.year-1?'past':i===forecast.year-1?'present':''}" ${i===forecast.year-1?'aria-current="step"':''} title="Year ${i+1}"><span class="sr-only">Year ${i+1}</span></li>`).join('')}</ol></div>
    </div>
    <div class="company-strip" aria-label="Company figures">
      ${values.map(([label,value,symbol,tone,title])=>`<div class="stat ${tone}"><span class="stat-icon">${icon(symbol,19)}</span>
        <span><small>${label}</small><b title="${escape(title)}">${value}</b></span></div>`).join('')}
    </div>
    <div class="play-layout">
      <nav class="rail" aria-label="Management departments">
        ${departments.map(([id,label,small,symbol])=>`<button class="rail-link" type="button" data-action="tab" data-value="${id}" data-key="tab-${id}"
          ${id===tab?'aria-current="page"':''} aria-label="${label}">${icon(symbol,19)}<span>${label}</span><small aria-hidden="true">${small}</small></button>`).join('')}
        <button class="rail-link cabinet-link" type="button" data-action="cabinet">${icon('trophy',19)}<span>Achievements</span><small>Badges</small></button>
      </nav>
      <section class="main-deck" aria-label="Department" id="department">${centre}</section>
      ${dispatch(event,run.plan,forecast,run)}
    </div>
    ${alertPlan(run,forecast,event)}
  </main>`;
}

export function headquarters(run) {
  const last = run.history.at(-1);
  const stage = last?.premise || 0;
  const cases = last?.cases || 520;
  const cashStress = run.cash < 90000;
  return `<div class="hq">
    <div class="deck-head"><div><p class="eyebrow">Firm operations</p><h2 tabindex="-1">Headquarters</h2></div><span class="facility ${cashStress?'rose':'mint'}"><i></i>${cashStress?'Low runway':stageNames[stage]}</span></div>
    <figure class="office-scene">
      ${office({ staff:run.staff, tools:run.tech.length, stage, cases, cashStress, markets:run.programs.length })}
      <figcaption><span>${icon('building',16)} ${num(run.staff)} staff · ${run.tech.length} AI tool${run.tech.length===1?'':'s'}</span></figcaption>
    </figure>
    <div class="office-status">
      <div><span>Paid human time</span><strong>${num(last?.paidHours ?? run.staff * campaignInfo.base.paidPerStaff)} <small>h</small></strong></div>
      <div><span>Client satisfaction</span><strong>${num(run.satisfaction)}<small>/100</small></strong></div>
      <div><span>Core market share</span><strong>${pct(last?.share ?? campaignInfo.base.firmCases / campaignInfo.base.districtCases)}</strong></div>
    </div>
    <div class="hq-note">${last ? `<p>${icon(last.profit < 0 ? 'alert' : 'chart',18)} <span><b>Last close</b> ${last.unserved > last.cases*.13 ? `${num(last.unserved)} cases went unserved.` : `${shortMoney(last.revenue)} in revenue${last.year > 1 ? ` · ${change(last.revenue,run.history.at(-2).revenue)} from last year` : ''}.`}</span></p>
      ${button('Open reports','tab',{value:'reports',style:'quiet',symbol:'file'})}` :
      `<p>${icon('info',18)} <span><b>Founding docket</b> Review the market wire, then set your first year’s plan.</span></p>${button('Browse AI tools','tab',{value:'tech',style:'quiet',symbol:'chip'})}`}
    </div>
  </div>`;
}

function optionsHead(symbol, title, description) {
  return `<div class="deck-head options-head"><div><p class="eyebrow">${icon(symbol,15)} Management</p><h2 tabindex="-1">${title}</h2><p>${description}</p></div></div>`;
}

function unlockNote(item, run, forecast, technology = true) {
  const year = forecast.year;
  const tech = campaigns[run.industry].tech;
  const owned = technology ? run.tech : [...run.tech, run.plan.tech];
  const parts = item.needs.filter(id=>!owned.includes(id)).map(id=>tech.find(t=>t.id===id).name);
  if (item.year > year) parts.unshift('Year ' + item.year);
  if ((item.expertise || 0) > forecast.expertise && !technology) parts.push('Specialist training');
  return parts.join(' · ');
}

export function technology(run, forecast) {
  const campaign = campaigns[run.industry];
  return `${optionsHead('chip','Technology','Install one new technology each year. Earlier tools open branches in research, delivery and integration.')}
    <div class="tree">${['Analysis','Delivery','Integration'].map(lane=>`<section class="tech-lane" aria-label="${lane} technology">
      <h3><i></i>${lane}</h3>${campaign.tech.filter(item=>item.lane===lane).map(item=>{
        const installed = run.tech.includes(item.id), selected = run.plan.tech===item.id;
        const available = canUnlock(item,run.tech,forecast.year,run.expertise);
        const requirements = item.needs.map(id=>campaign.tech.find(t=>t.id===id).name);
        return `<article class="upgrade ${installed?'installed':selected?'selected':''}">
          <header>${seal(item.icon,lane==='Delivery'?'mint':'violet')}<div><h4>${item.name}</h4>
            <small>${installed ? 'Installed' : selected ? 'Queued this year' : available ? 'Available' : 'Locked'}</small></div></header>
          <p>${item.text}</p><div class="upgrade-cost"><b>${shortMoney(item.cost)}</b><small>${shortMoney(item.license)}/yr + per-case fees</small></div>
          ${!installed && requirements.length ? `<small class="prereqs">Requires ${requirements.join(' + ')}.</small>` : ''}
          ${installed ? '' : button(selected?'Remove from plan':available?'Queue upgrade':unlockNote(item,run,forecast), 'tech',
            {value:item.id,style:selected?'queued':'secondary',symbol:available?(selected?'check':'plus'):'lock',disabled:!available,key:`tech-${item.id}`,pressed:selected})}
        </article>`;
      }).join('')}</section>`).join('')}</div>`;
}

export function workforce(run, forecast) {
  const more = run.staff + run.plan.staff < campaigns[run.industry].base.maxStaff && run.plan.staff < forecast.recruitment;
  const fewer = run.staff + run.plan.staff > 1 && run.plan.staff > -3;
  const teamDelta = run.plan.staff;
  const fill = Math.min(1, forecast.company.after / forecast.capacity);
  return `${optionsHead('people','Workforce','Hire against projected work, or free up cash by carrying a smaller team. Staff changes take part of the year to settle.')}
    <section class="people-plan"><div><span class="eyebrow">Year-end team</span><strong>${forecast.staff}<small> staff</small></strong>
      <small>${teamDelta ? `${teamDelta>0?'+':''}${teamDelta} staged` : `${run.staff} on staff today`}</small></div>
      <div class="stepper" aria-label="Plan staff changes">
        ${button('Reduce team','staff',{value:-1,style:'secondary',symbol:'minus',disabled:!fewer,key:'hire-minus'})}
        ${button('Hire','staff',{value:1,style:'secondary',symbol:'plus',disabled:!more,key:'hire-plus'})}
      </div><p>${num(forecast.recruitment)} hires available this year. ${money(campaigns[run.industry].base.hireCost)} per hire and ${money(campaigns[run.industry].base.exitCost)} per departure.</p>
    </section>
    <div class="capacity"><div><span>Projected use of case capacity</span><b>${num(fill*100)}%</b></div><span class="work-track"><i style="--fill:${fill*100}%"></i></span>
      <p>${num(forecast.capacity)} productive hours available · ${num(forecast.company.after)} hours requested</p></div>
    <section class="work-options"><h3>Training</h3><div class="option-list">
      ${Object.entries(training).map(([id,type])=>{
        const expertise = id==='expert';
        const level = expertise ? run.expertise : run.literacy;
        const text = id==='none'?'Keep everyone on the docket.':
          expertise?'Raise service quality. Unlock specialist compliance work.':'Get more time savings from the tools you use.';
        return optionRow('training',id,type.name,text,id==='none'?'$0':`${money(type.cost)}/staff · ${num(level)}/3 levels`,
          run.plan.training===id,id!=='none' && level>=3,expertise?'gem':id==='ai'?'chip':'people');
      }).join('')}</div></section>
    <section class="work-options"><h3>Compensation</h3><div class="option-list">
      ${optionRow('pay','standard','Market pay','Stay on the district’s standard pay scale.','Standard rate',run.plan.pay==='standard',false,'wallet')}
      ${optionRow('pay','competitive','Retention pay','Improve service consistency through better pay.','+6% payroll rate',run.plan.pay==='competitive',false,'heart')}
    </div></section>`;
}

function optionRow(action,id,name,text,tag,selected,disabled,symbol) {
  return `<button type="button" class="choice-row ${selected?'selected':''}" data-action="${action}" data-value="${id}" data-key="${action}-${id}"
    aria-pressed="${selected}" ${disabled?'disabled':''}><span class="choice-icon">${icon(symbol,21)}</span><span class="choice-main">
    <b>${name}</b><small>${text}</small></span><span class="choice-meta">${tag}${icon(disabled?'lock':selected?'check':'plus',16)}</span></button>`;
}

export function priceDesk(run, forecast) {
  return `${optionsHead('wallet','Pricing','Choose where your time savings go. Lower fees can grow purchases as well as attract clients from competing firms.')}
    <div class="prices"><div><small>Your core fee</small><strong>${money(forecast.price)}</strong></div><div><small>Rival core fee</small><strong>${money(forecast.rivalPrice)}</strong></div>
      <div><small>Net savings passed on</small><strong>${pct(forecast.district.pass)}</strong></div></div>
    <div class="option-list pricing-list">
      ${campaigns[run.industry].pricing.map(item=>optionRow('pricing',item.id,item.name,item.text,item.tag,run.plan.pricing===item.id,
        Boolean(item.year && (forecast.year < item.year || (!run.tech.length && !run.plan.tech))),item.icon)).join('')}
    </div>`;
}

export function markets(run,forecast) {
  return `${optionsHead('globe','Market expansion','Open one practice line each year. Opening a service has a cash cost and a recurring operating budget.')}
    <div class="market-list">${campaigns[run.industry].programs.map((item,i)=>{
      const active=run.programs.includes(item.id), selected=run.plan.program===item.id;
      const locked=!canUnlock(item,[...run.tech,run.plan.tech],forecast.year,forecast.expertise);
      const people=forecast.interest.find(line=>line.id===item.id);
      return `<article class="market-option ${selected?'selected':''}">
      <div class="market-banner ${['mint','violet','gold'][i]}">${seal(item.icon,['mint','violet','gold'][i])}
        <span>${active?'Operating':selected?'Queued this year':locked?'Locked':'Available'}</span></div>
      <div class="market-copy"><h3>${item.name}</h3><p>${item.text}</p>
      <div class="upgrade-cost"><b>${shortMoney(item.cost)} setup</b><small>${shortMoney(item.upkeep)}/yr</small></div>
      ${people?`<p class="market-volume">${num(people.served)} cases forecast · ${money(people.price)} per case</p>`:''}
      ${active?'':button(selected?'Remove from plan':locked?unlockNote(item,run,forecast,false):'Queue opening','program',
        {value:item.id,style:selected?'queued':'secondary',symbol:locked?'lock':selected?'check':'plus',disabled:locked,pressed:selected,key:`market-${item.id}`})}
      </div></article>`;
    }).join('')}</div>`;
}

export function review(run, forecast, event) {
  const tech = campaigns[run.industry].tech.find(t=>t.id===run.plan.tech);
  const expansion = campaigns[run.industry].programs.find(t=>t.id===run.plan.program);
  const quote = campaigns[run.industry].pricing.find(t=>t.id===run.plan.pricing);
  const needsReply = event.replies && run.plan.reply === null;
  const overspend = forecast.upfront > run.cash;
  const payroll = forecast.expenses.payroll;
  const tradingCost = forecast.operating - payroll;
  return `<p class="eyebrow">Decision docket</p><h2 id="dialog-title">Review year ${forecast.year}</h2>
    <div class="review-brief"><div><span>Offer</span><b>${quote.name}</b><small>${money(forecast.price)} per core case</small></div>
      <div><span>Team</span><b>${forecast.staff} staff</b><small>${training[run.plan.training].name} · ${pay[run.plan.pay].name}</small></div>
      <div><span>Investment</span><b>${tech?.name || 'No new AI tools'}</b><small>${expansion?.name || 'No new practice line'}</small></div>
      <div><span>Market wire</span><b>${event.replies?.[run.plan.reply]?.name || (needsReply ? 'Response pending' : 'No response needed')}</b><small>${event.title}</small></div></div>
    <dl class="review-ledger"><div><dt>Cash at start</dt><dd>${money(run.cash)}</dd></div>
      <div><dt>Projected revenue · ${num(forecast.cases)} cases</dt><dd>${money(forecast.revenue)}</dd></div>
      <div><dt>Payroll</dt><dd>−${money(payroll)}</dd></div><div><dt>Other recurring costs</dt><dd>−${money(tradingCost)}</dd></div>
      <div><dt>Upfront decisions</dt><dd>−${money(forecast.upfront)}</dd></div>
      <div class="review-total"><dt>Projected year-end cash</dt><dd class="${forecast.cash<0?'down':'up'}">${money(forecast.cash)}</dd></div></dl>
    ${needsReply?'<p class="banner gold">Choose a response to the Market wire before running the year.</p>':''}
    ${overspend?'<p class="banner rose">Upfront costs exceed your available cash. Revise this plan to run the year.</p>':''}
    ${forecast.cash<0 && !overspend?'<p class="banner rose">This plan is projected to end in bankruptcy.</p>':''}
    <div class="modal-actions">${button('Back to planning','dismiss',{style:'secondary'})}
    ${needsReply?button('Choose a response','wire',{style:'primary',symbol:'radio'}):
      button(`Run year ${forecast.year}`,'run',{style:'primary',symbol:'play',disabled:overspend})}</div>`;
}
