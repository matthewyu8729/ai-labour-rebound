import { achievements, ending, score } from './progression.mjs';
import { ended, currentEvent, fitPlan, newRun, prepare, randomSeed, readSave, runYear, writeSave } from './state.mjs';
import { button, escape, num, one, shortMoney, signedMoney } from './present.mjs';
import { headquarters, header, landing, markets, playing, priceDesk, review, setup, technology, workforce } from './screens.mjs';
import { annual, cabinet, campaignReport, economics, help, reports } from './reports.mjs';

const app = document.querySelector('#app');
const modal = document.querySelector('#dialog');
const announcer = document.querySelector('#announcer');
const storage = {
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};
const saved = readSave(storage);
let { run, collection } = saved;
let screen = 'home';
let tab = 'hq';
let chosenYear = 0;
let setupOptions = { level: 'standard' };
let notice = saved.notice;
let saveDisabled = false;
let activeDialog = '';
let dialogTrigger;
let proposedRun;

const panels = {
  hq: headquarters,
  tech: technology,
  team: workforce,
  pricing: priceDesk,
  market: markets,
  reports: (state) => reports(state, chosenYear),
};

function announce(message) {
  announcer.textContent = '';
  requestAnimationFrame(() => { announcer.textContent = message; });
}

function persist() {
  saveDisabled = !writeSave(storage, run, collection);
}

function render(focusTarget) {
  let content;
  if (screen === 'home') content = landing(run, collection.length, notice, run && ended(run));
  if (screen === 'setup') content = setup(run, setupOptions);
  if (screen === 'playing') {
    const forecast = prepare(run);
    content = playing(run, tab, forecast, currentEvent(run), panels[tab](run, forecast));
  }
  if (screen === 'end') content = campaignReport(run);
  app.innerHTML = header(screen) + (saveDisabled ? '<p class="storage-warning">Browser storage is unavailable. This session will last until the page closes.</p>' : '') + content;
  if (focusTarget) {
    const target = app.querySelector(focusTarget);
    (target?.disabled ? app.querySelector('.stepper button:enabled, #department h2') : target)?.focus({ preventScroll: true });
  }
}

function switchScreen(next) {
  if (modal.open) closeModal(false);
  screen = next;
  window.scrollTo(0, 0);
  render('#main-content');
}

function showModal(kind, content, size = '') {
  if (!modal.open) dialogTrigger = document.activeElement;
  activeDialog = kind;
  modal.className = 'game-modal ' + size;
  modal.innerHTML = `${kind==='annual'?'':button('Close','dismiss',{style:'quiet dialog-close',symbol:'close'})}
    <div class="dialog-body">${content}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  const heading = modal.querySelector('#dialog-title');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function closeModal(restore = true) {
  if (modal.open) modal.close();
  activeDialog = '';
  if (restore && dialogTrigger?.isConnected) dialogTrigger.focus({ preventScroll: true });
}

function openAnnual() {
  showModal('annual', annual(run), 'wide annual-modal');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const formatting = { money: shortMoney, signed: signedMoney, number: num };
  for (const target of modal.querySelectorAll('[data-count]')) {
    const final = Number(target.dataset.count);
    const format = formatting[target.dataset.format];
    const start = performance.now();
    const animate = time => {
      if (!target.isConnected) return;
      const progress = Math.min(1, (time - start) / 560);
      target.textContent = format(final * (1 - (1-progress)**3));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }
}

function begin(next) {
  run = next;
  tab = 'hq';
  chosenYear = 0;
  notice = '';
  persist();
  switchScreen('playing');
}

function showSetup(replay = false) {
  setupOptions = replay && run ? { level:run.difficulty, name:run.name, seed:run.seed } : { level:run?.difficulty || 'standard' };
  switchScreen('setup');
}

function openSaved() {
  tab = 'hq';
  chosenYear = 0;
  if (ended(run)) {
    switchScreen('end');
  } else {
    switchScreen('playing');
  }
  if (run.pending) openAnnual();
}

function stageChange(key, value, focus) {
  const wasProgram = run.plan.program;
  const plan = fitPlan(run, { ...run.plan, [key]: value });
  run = { ...run, plan };
  persist();
  render(focus ? `[data-key="${focus}"]` : null);
  const forecast = prepare(run);
  if (wasProgram && !plan.program && key !== 'program') announce('The scheduled opening was removed because a requirement changed.');
  else announce(`Year plan updated. ${num(forecast.cases)} cases projected. Upfront costs ${shortMoney(forecast.upfront)}.`);
}

function playTab(next, source) {
  if (!Object.hasOwn(panels,next)) return;
  tab = next;
  render();
  const focus = source.classList.contains('rail-link') ? app.querySelector(`[data-key="tab-${tab}"]`) : app.querySelector('#department h2');
  focus?.focus({ preventScroll: true });
  const main = app.querySelector('.main-deck');
  if (main.getBoundingClientRect().top < 0 || matchMedia('(max-width: 850px)').matches) main.scrollIntoView({ block: 'start' });
}

function reportForDialog() {
  if (activeDialog === 'annual' || !chosenYear || screen === 'end') return run?.history.at(-1);
  return run?.history[chosenYear - 1] || run?.history.at(-1);
}

function menu() {
  showModal('menu', `<p class="eyebrow">AI Tycoon</p><h2 id="dialog-title">Game menu</h2>
    <p class="modal-intro">${run?`Market seed ${run.seed}. Your progress autosaves in this browser.`:'Start a new campaign to enter the Meridian District.'}</p>
    <div class="menu-stack">
      ${button('Title screen','home',{style:'secondary',symbol:'building'})}
      ${button('Achievement cabinet','cabinet',{style:'secondary',symbol:'trophy'})}
      ${run?button('Reset campaign','confirm-reset',{style:'secondary',symbol:'alert'}):''}
      ${button('Economic assumptions','economics',{style:'secondary',symbol:'info'})}
    </div>`);
}

function shareText() {
  const result = score(run.history, run);
  const last = run.history.at(-1);
  const round = last.district.value === null ? 'No measurable district rebound' : `${one(last.district.value)}% district rebound`;
  return `AI Tycoon · ${run.name}
${ending(run).title} · Year ${last.year} of 10 · Score ${result.total}/100
${num(result.served)} cases served · ${shortMoney(last.cash)} final cash · ${round}
Market seed ${run.seed} · ${new URL('./', location.href).href}`;
}

async function share() {
  const text = shareText();
  try {
    await navigator.clipboard.writeText(text);
    const status = document.querySelector('#share-status');
    if (status) status.textContent = 'Campaign summary copied.';
  } catch {
    showModal('share', `<p class="eyebrow">Campaign report</p><h2 id="dialog-title">Copy your results</h2>
      <label class="form-label" for="share-copy">Summary</label><textarea rows="6" id="share-copy" readonly>${escape(text)}</textarea>
      <div class="modal-actions">${button('Done','dismiss',{style:'primary'})}</div>`);
    modal.querySelector('textarea').select();
  }
}

document.addEventListener('click', event => {
  const source = event.target.closest('button[data-action]');
  if (!source || source.disabled) return;
  const { action, value, key } = source.dataset;
  if (action === 'home') switchScreen('home');
  else if (action === 'setup') showSetup();
  else if (action === 'replay') showSetup(true);
  else if (action === 'continue') openSaved();
  else if (action === 'help') showModal('help', help());
  else if (action === 'cabinet') showModal('cabinet', cabinet(collection, run), 'wide');
  else if (action === 'menu') menu();
  else if (action === 'dismiss') {
    if (activeDialog === 'annual-economics') openAnnual();
    else closeModal();
  }
  else if (action === 'economics') {
    const returnTo = activeDialog === 'annual';
    showModal(returnTo ? 'annual-economics' : 'economics', economics(reportForDialog(), returnTo), 'wide');
  }
  else if (action === 'annual') openAnnual();
  else if (action === 'confirm-reset') showModal('reset', `<p class="eyebrow">Game menu</p><h2 id="dialog-title">Reset this campaign?</h2>
    <p class="modal-intro">The current firm and its annual reports will be cleared from this browser. Your collected badges will stay.</p>
    <div class="modal-actions">${button('Cancel','menu',{style:'secondary'})}
    ${button('Reset campaign','reset',{style:'danger'})}</div>`);
  else if (action === 'reset') {
    run = null;
    persist();
    switchScreen('home');
    announce('Campaign cleared. Your collected badges are available.');
  }
  else if (action === 'start-confirm' && proposedRun) {
    const ready = proposedRun;
    proposedRun = null;
    begin(ready);
  }
  else if (action === 'tab') playTab(value, source);
  else if (action === 'review') showModal('review', review(run,prepare(run),currentEvent(run)));
  else if (action === 'wire') {
    closeModal(false);
    const wire = document.querySelector('#market-wire');
    wire.scrollIntoView({ block: 'center' });
    (wire.querySelector('.reply') || wire).focus({ preventScroll: true });
  }
  else if (action === 'run') {
    try {
      run = runYear(run);
      collection = [...new Set([...collection, ...run.awards])];
      persist();
      openAnnual();
    } catch (error) {
      announce(error.message);
    }
  }
  else if (action === 'next') {
    run = { ...run, pending: false };
    persist();
    if (ended(run)) switchScreen('end');
    else {
      tab = 'hq';
      chosenYear = 0;
      switchScreen('playing');
    }
  }
  else if (action === 'share') void share();
  else if (action === 'staff') stageChange('staff', run.plan.staff + Number(value),key);
  else if (action === 'reply') stageChange('reply', Number(value),key);
  else if (action === 'tech' || action === 'program') stageChange(action,run.plan[action]===value?'':value,key);
  else if (['pricing','training','pay'].includes(action)) stageChange(action,value,key);
});

document.addEventListener('change',event => {
  if (event.target.id !== 'report-year') return;
  chosenYear = Number(event.target.value);
  render('#report-year');
});

document.addEventListener('submit',event => {
  if (event.target.id !== 'setup-form') return;
  event.preventDefault();
  const input = new FormData(event.target);
  const name = String(input.get('firm')).trim();
  if (!name) {
    event.target.elements.firm.setCustomValidity('Enter a firm name.');
    event.target.elements.firm.reportValidity();
    return;
  }
  const next = newRun(name, input.get('difficulty'), Number(input.get('seed')) || randomSeed());
  if (!run || ended(run)) begin(next);
  else {
    proposedRun = next;
    showModal('start-confirm', `<p class="eyebrow">New campaign</p><h2 id="dialog-title">Open ${escape(name)}?</h2>
      <p class="modal-intro">Opening this firm replaces the active campaign for ${escape(run.name)}. Your achievement cabinet carries over.</p>
      <div class="modal-actions">${button('Keep my campaign','dismiss',{style:'secondary'})}
      ${button('Open the new firm','start-confirm',{style:'primary',symbol:'play'})}</div>`);
  }
});

document.addEventListener('input',event => {
  if (event.target.id==='firm-name') event.target.setCustomValidity('');
});
modal.addEventListener('cancel',event => {
  event.preventDefault();
  if (activeDialog === 'annual-economics') openAnnual();
  else if (activeDialog !== 'annual') closeModal();
});

render();
