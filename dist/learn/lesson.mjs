import { rebound, steam, quantityAtPrice, demand, tellers, legal, software } from './lesson-model.mjs';
import { sources, historyStages, flowNodes, mechanisms, timeline, printing, softwareEras, constraints, decisions, quiz } from './lesson-content.mjs';

const byId = id => document.getElementById(id);
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const button = (text, onClick, className) => {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
};
const format = (value, digits = 1) => value.toLocaleString('en-GB', { maximumFractionDigits: digits });
const signed = value => `${value > 0 ? '+' : ''}${format(value)}%`;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const manifestURL = new URL('../images/learn/manifest.json', import.meta.url);
const imageIndex = new Map();
const pendingImages = new Set();
let imagesLoaded = false;

function fallback(slot) {
  slot.classList.add('missing-image');
  if (!slot.querySelector('.art-fallback')) slot.append(element('div', 'art-fallback'));
}

function hydrateImage(slot) {
  if (slot.dataset.hydrated) return;
  const asset = imageIndex.get(slot.dataset.image);
  if (!asset) {
    if (imagesLoaded) fallback(slot);
    else pendingImages.add(slot);
    return;
  }
  slot.dataset.hydrated = 'true';
  const figure = element('figure', 'lesson-image');
  const frame = element('div', 'image-frame');
  const image = document.createElement('img');
  image.src = new URL(asset.path, manifestURL);
  image.alt = asset.alt;
  image.width = asset.width;
  image.height = asset.height;
  if (slot.hasAttribute('data-eager')) image.fetchPriority = 'high';
  else image.loading = 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.remove();
    fallback(frame);
  });
  frame.append(image);
  const citation = element('figcaption', 'image-caption');
  citation.append(element('span', '', asset.title));
  const link = element('a', '', 'Image credit');
  link.href = new URL(asset.creditPath, manifestURL);
  link.setAttribute('aria-label', `Image credit for ${asset.title}`);
  citation.append(link);
  figure.append(frame, citation);
  slot.replaceChildren(figure);
}

function imageSlot(id) {
  const slot = element('div', 'figure-slot');
  slot.dataset.image = id;
  hydrateImage(slot);
  return slot;
}

function images(ids, className = 'image-group') {
  const group = element('div', className);
  ids.forEach(id => group.append(imageSlot(id)));
  return group;
}

fetch(manifestURL)
  .then(response => {
    if (!response.ok) throw new Error('Image manifest unavailable');
    return response.json();
  })
  .then(manifest => {
    for (const asset of manifest.assets) imageIndex.set(asset.id, asset);
  })
  .catch(() => { /* The illustrations can fall back while the lesson remains interactive. */ })
  .finally(() => {
    imagesLoaded = true;
    document.querySelectorAll('[data-image]').forEach(hydrateImage);
    pendingImages.forEach(slot => { if (slot.isConnected) hydrateImage(slot); });
    pendingImages.clear();
  });

function disclosure(label, content, className = 'source') {
  const detail = element('details', className);
  detail.append(element('summary', '', label), content);
  return detail;
}

function citationList(ids) {
  const list = element('ul', 'source-list');
  for (const id of ids) {
    const item = element('li');
    const [title, href] = sources[id];
    const link = element('a', '', title);
    link.href = href;
    item.append(link);
    list.append(item);
  }
  return list;
}

function choose(group, selected) {
  for (const key of group.querySelectorAll('button')) key.setAttribute('aria-pressed', String(key === selected));
}

function arrow(branch = false) {
  const view = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  view.setAttribute('viewBox', branch ? '0 0 300 44' : '0 0 24 28');
  view.setAttribute('class', branch ? 'flow-arrow fork' : 'flow-arrow');
  view.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(view.namespaceURI, 'path');
  path.setAttribute('d', branch
    ? 'M150 2v12H76v26m-5-6 5 6 5-6M150 14h74v26m-5-6 5 6 5-6'
    : 'M12 1v23m-6-7 6 7 6-7');
  view.append(path);
  return view;
}

function range(parent, id, label, { min, max, step, value, display = format }, refresh) {
  const box = element('div', 'range-control');
  const title = element('label', '', label);
  title.htmlFor = id;
  const output = element('output', 'range-value');
  output.htmlFor = id;
  const input = element('input');
  input.type = 'range';
  input.id = id;
  Object.assign(input, { min, max, step, value });
  const limits = element('div', 'range-limits');
  limits.append(element('span', '', display(min)), element('span', '', display(max)));
  const row = element('div', 'range-header');
  row.append(title, output);
  function read() {
    output.value = display(input.valueAsNumber);
    input.setAttribute('aria-valuetext', output.value);
  }
  read();
  input.addEventListener('input', () => { read(); refresh(); });
  box.append(row, input, limits);
  parent.append(box);
  return { input, get value() { return input.valueAsNumber; }, set(value) { input.value = value; read(); } };
}

const counters = new WeakMap();
function countTo(node, to, digits = 1) {
  const previous = counters.get(node);
  cancelAnimationFrame(previous?.frame ?? 0);
  const state = { value: to, target: to, frame: 0 };
  counters.set(node, state);
  if (!previous || motion.matches || previous.value === to) {
    node.textContent = format(to, digits);
    return;
  }
  const start = performance.now();
  function tick(now) {
    const portion = Math.min(1, (now - start) / 230);
    state.value = previous.value + (to - previous.value) * (1 - (1 - portion) ** 3);
    node.textContent = format(state.value, digits);
    if (portion < 1) state.frame = requestAnimationFrame(tick);
  }
  state.frame = requestAnimationFrame(tick);
}

function bars(container, legends, suffix = '') {
  const rows = legends.map(([label, key]) => {
    const row = element('div', `bar-row ${key}`);
    const heading = element('div', 'bar-heading');
    const number = element('strong');
    heading.append(element('span', '', label), number);
    const track = element('div', 'bar-track');
    track.setAttribute('aria-hidden', 'true');
    const fill = element('div', 'bar-fill');
    track.append(fill);
    row.append(heading, track);
    container.append(row);
    return { fill, number };
  });
  return (values, maximum = Math.max(...values, 1)) => {
    rows.forEach(({ fill, number }, index) => {
      fill.style.width = `${100 * values[index] / maximum}%`;
      number.textContent = `${format(values[index])}${suffix}`;
    });
  };
}

const comparisonBars = [['Baseline', 'baseline'], ['With efficiency only', 'efficient'], ['Actual use', 'actual']];

function readouts(container, labels) {
  const values = labels.map(label => {
    const group = element('div');
    const outcome = element('dd');
    group.append(element('dt', '', label), outcome);
    container.append(group);
    return outcome;
  });
  return entries => entries.forEach((entry, i) => { values[i].textContent = entry; });
}

function setStatus(id, text) {
  const status = byId(id);
  if (status.textContent !== text) status.textContent = text;
}

function chapterProgress() {
  const sections = [...document.querySelectorAll('[data-chapter]')];
  const links = [...byId('chapter-links').querySelectorAll('a')];
  let active = -1;
  return () => {
    const index = Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top < innerHeight * 0.36));
    if (active !== index) {
      links[active]?.removeAttribute('aria-current');
      links[index].setAttribute('aria-current', 'location');
      const rail = byId('chapter-links');
      const link = links[index];
      const box = rail.getBoundingClientRect();
      const item = link.getBoundingClientRect();
      if (item.left < box.left || item.right > box.right) rail.scrollLeft += item.left - box.left - 14;
      active = index;
      byId('chapter-count').textContent = `${String(index + 1).padStart(2, '0')} / ${sections.length}`;
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    byId('progress-fill').style.width = `${max > 0 ? Math.min(100, 100 * scrollY / max) : 0}%`;
  };
}

function mountHistory() {
  const rail = byId('story-rail');
  const steps = [...byId('story-steps').children];
  const visual = byId('story-visual');
  let stage = -1;
  let answered = false;
  let manualUntil = 0;

  function select(index, force = false) {
    if (stage === index && !force) return;
    stage = index;
    choose(rail, rail.children[index]);
    steps.forEach((step, item) => step.classList.toggle('is-current', index === item));
    const info = historyStages[index];
    visual.replaceChildren(element('h3', '', index === 5 && answered ? 'Total use depends on both forces' : info.title));
    if (info.images) visual.append(images(info.images));
    if (info.diagram) {
      const chart = element('div', 'stage-diagram');
      chart.append(element('strong', '', info.diagram[0]), arrow(), element('strong', '', info.diagram[1]));
      visual.append(chart);
    }
    if (info.bars || (index === 5 && answered)) {
      const data = info.bars ?? [['Starting coal use', 100], ['Illustrative use after growth', 150]];
      const chart = element('div', 'story-chart');
      const update = bars(chart, data.map(([label], i) => [label, i ? 'actual' : 'baseline']));
      update(data.map(([, number]) => number));
      visual.append(chart, element('p', 'fine', info.note ?? 'In this example, additional engines use more than the amount of coal saved per engine.'));
    } else if (index === 5) visual.append(element('p', 'stage-question', 'Less coal per engine. More engines. Which change is bigger?'));
    visual.classList.remove('stage-enter');
    requestAnimationFrame(() => visual.classList.add('stage-enter'));
  }

  historyStages.forEach(({ label }, index) => {
    const trigger = button(String(index + 1), () => {
      manualUntil = performance.now() + 900;
      select(index);
      if (matchMedia('(min-width: 761px)').matches || index === 5) {
        steps[index].scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
      }
    });
    trigger.setAttribute('aria-label', `Stage ${index + 1}: ${label}`);
    rail.append(trigger);
  });
  byId('prediction').addEventListener('click', event => {
    const trigger = event.target.closest('[data-prediction]');
    if (!trigger) return;
    choose(byId('prediction'), trigger);
    answered = true;
    const correct = trigger.dataset.prediction === 'depends';
    byId('prediction-feedback').hidden = false;
    setStatus('prediction-feedback', `${correct ? 'Exactly.' : 'That is possible.'} Total use depends on how much activity expands. Jevons pointed out that it can rise if the extra activity outweighs the fuel saving per engine.`);
    select(5, true);
  });
  select(0);
  return () => {
    if (performance.now() < manualUntil) return;
    const height = innerHeight;
    const storyTop = byId('story-steps').getBoundingClientRect();
    if (storyTop.top > height * 0.87 || storyTop.bottom < height * 0.2) return;
    const boundary = height * (innerWidth > 760 ? 0.57 : 0.74);
    const index = steps.findLastIndex(item => item.getBoundingClientRect().top < boundary);
    if (index >= 0) select(index);
  };
}

function mountSteam() {
  const control = byId('steam-controls');
  const efficiency = range(control, 'steam-efficiency', 'Coal reduction per engine', {
    min: 0, max: 90, step: 1, value: 50, display: value => `${value}%`,
  }, refresh);
  const adoption = range(control, 'steam-usage', 'Steam engine use', {
    min: 1, max: 4, step: 0.05, value: 1, display: value => `${format(value, 2)}×`,
  }, refresh);
  const paint = bars(byId('steam-bars'), comparisonBars, ' t');
  const metrics = readouts(byId('steam-stats'), ['Expected savings', 'Actual savings', 'Rebound', 'Change vs. baseline']);
  const marks = byId('steam-marks');
  const engines = element('div', 'engine-marks');
  const coal = element('div', 'coal-marks');
  const createMarks = (row, kind, total) => {
    const label = element('span', 'mark-title', kind);
    row.append(label);
    const icons = element('div', 'mark-icons');
    for (let i = 0; i < total; i++) icons.append(element('i'));
    row.append(icons);
    return [...icons.children];
  };
  const engineIcons = createMarks(engines, 'Engines', 20);
  const coalIcons = createMarks(coal, 'Coal used', 20);
  marks.append(engines, coal);

  function refresh() {
    const result = steam(efficiency.value, adoption.value);
    countTo(byId('coal-total'), result.actual);
    setStatus('steam-outcome', result.outcome);
    byId('steam-outcome').dataset.outcome = result.outcome;
    paint([result.baseline, result.fixed, result.actual]);
    metrics([`${format(result.expectedSavings)} t`, `${format(result.actualSavings)} t`, result.percent === null ? 'Undefined' : `${format(result.percent)}%`, signed(result.change)]);
    engineIcons.forEach((mark, index) => mark.classList.toggle('on', index < Math.ceil(result.engines / 20)));
    coalIcons.forEach((mark, index) => mark.classList.toggle('on', index < Math.ceil(result.actual / 20)));
    setStatus('engine-count', `${format(result.engines, 0)} engines using ${format(result.perEngine, 2)} tonnes each. Each symbol represents up to 20 engines or tonnes.`);
    setStatus('steam-message', result.percent === null ? 'Rebound is undefined because there is no initial saving. The change in total use still applies.'
      : result.percent > 100 + 1e-8 ? 'Extra steam use has absorbed all the saving and pushed total coal use above 100 tonnes.'
      : Math.abs(result.percent - 100) < 1e-8 ? 'Additional use has absorbed the entire saving. Coal use is back at its starting level.'
      : result.percent > 0 ? 'Extra use absorbs part of the saving. Total coal use remains below 100 tonnes.'
      : 'With use held fixed, the efficiency improvement delivers the full expected saving.');
  }
  function preset(fuel, scale) {
    efficiency.set(fuel);
    adoption.set(scale);
    refresh();
  }
  const presets = byId('steam-presets');
  [['No rebound', 1], ['Partial rebound', 1.5], ['Full rebound', 2], ['Backfire', 3]].forEach(([label, scale]) => {
    presets.append(button(label, () => preset(50, scale)));
  });
  byId('steam-reset').addEventListener('click', () => preset(50, 1));
  refresh();
}

function mountMechanism() {
  const chart = byId('flow');
  const panel = byId('flow-detail');
  const nodes = {};
  const upstream = ['innovation', 'efficiency', 'cost'];
  const left = ['prices', 'existing'];
  const right = ['profits', 'newMarkets'];

  function select(key) {
    for (const [nodeId, node] of Object.entries(nodes)) {
      node.setAttribute('aria-pressed', String(key === nodeId));
      const side = left.includes(key) ? left : right.includes(key) ? right : [];
      node.classList.toggle('on-path', nodeId === key || (side.length > 0 && [...upstream, ...side].includes(nodeId)));
    }
    chart.dataset.active = left.includes(key) ? 'buyer' : right.includes(key) ? 'producer' : 'top';
    const [title, why, example] = flowNodes[key];
    panel.replaceChildren(element('p', 'eyebrow', 'Selected step'), element('h3', '', title), element('p', '', why), element('p', 'worked', example));
    const image = { innovation: 'software-engineering', prices: 'legal-services', newMarkets: 'printing-press' }[key];
    if (image) panel.append(imageSlot(image));
  }
  function node(key) {
    const trigger = button(flowNodes[key][0], () => select(key), `flow-node ${key}`);
    nodes[key] = trigger;
    return trigger;
  }
  const top = element('div', 'flow-top');
  upstream.forEach((key, index) => {
    if (index) top.append(arrow());
    top.append(node(key));
  });
  chart.append(top, arrow(true));
  const branches = element('div', 'flow-branches');
  for (const [className, ids] of [['buyer', left], ['producer', right]]) {
    const lane = element('div', `flow-lane ${className}`);
    lane.append(node(ids[0]), arrow(), node(ids[1]));
    branches.append(lane);
  }
  chart.append(branches);
  select('cost');
  for (const entry of mechanisms) {
    const text = element('div', 'reveal-copy');
    text.append(element('p', '', entry.text));
    if (entry.image) text.append(imageSlot(entry.image));
    else text.append(element('p', 'mini-flow', entry.visual));
    byId('mechanisms').append(disclosure(entry.title, text, `expand mechanism-item ${entry.colour}`));
  }
}

function mountPrint(panel) {
  const studio = element('div', 'timeline-interactive');
  studio.append(element('h4', '', 'Follow what came off the press'));
  const controls = element('div', 'button-row');
  const detail = element('div', 'print-detail');
  const reset = button('Start over', () => { reveal(-1, -1); next.focus(); }, 'text-button');
  const next = button('Begin the print run', () => {
    reveal(revealed + 1, revealed + 1);
    if (next.hidden) controls.lastElementChild.focus();
  });
  let revealed = -1;
  function reveal(last, active) {
    revealed = last;
    controls.replaceChildren();
    for (let i = 0; i <= last; i++) {
      const key = button(printing[i][0], () => {
        reveal(last, i);
        controls.children[i].focus();
      });
      key.setAttribute('aria-pressed', String(active === i));
      controls.append(key);
    }
    next.hidden = last === printing.length - 1;
    next.textContent = last < 0 ? 'Begin the print run' : `Reveal ${printing[last + 1]?.[0].toLowerCase() ?? 'next'}`;
    reset.hidden = last < 0;
    if (active < 0) {
      detail.replaceChildren(element('p', 'fine', 'A scribe had to copy each manuscript by hand. Discover what changed when printers could reuse the type.'));
    } else {
      const [title, summary, image] = printing[active];
      const copy = element('div');
      copy.append(element('h5', '', title), element('p', '', summary));
      detail.replaceChildren(copy, image ? imageSlot(image) : element('div', 'paper-sample', title));
    }
  }
  studio.append(controls, detail, next, reset);
  panel.append(studio);
  reveal(-1, -1);
}

function mountSoftwareEras(panel) {
  const studio = element('div', 'timeline-interactive');
  studio.append(element('h4', '', 'Explore the software eras'));
  const controls = element('div', 'button-row');
  const display = element('div', 'print-detail software-detail');
  let keys;
  function select(index) {
    choose(controls, keys[index]);
    const [title, text, image] = softwareEras[index];
    const copy = element('div');
    copy.append(element('h5', '', title), element('p', '', text));
    display.replaceChildren(copy);
    if (image) display.append(imageSlot(image));
  }
  keys = softwareEras.map(([title], index) => button(title, () => select(index)));
  controls.append(...keys);
  studio.append(controls, display);
  panel.append(studio);
  select(0);
}

function mountATM(panel) {
  const studio = element('div', 'timeline-interactive');
  studio.append(element('h4', '', 'Try the branch arithmetic'), element('p', '', 'Start with 100 branches and 20 tellers at each branch. Change the after figures below. All settings are hypothetical.'));
  const layout = element('div', 'timeline-lab');
  const controls = element('div');
  const branches = range(controls, 'atm-branches', 'Branches after ATM adoption', {
    min: 60, max: 200, step: 1, value: 143,
  }, refresh);
  const staff = range(controls, 'atm-staff', 'Tellers per branch after adoption', {
    min: 5, max: 26, step: 1, value: 13,
  }, refresh);
  controls.append(button('Reset branch example', () => { branches.set(143); staff.set(13); refresh(); }, 'text-button'));
  const result = element('div', 'branch-result');
  const paint = bars(result, [['Before', 'baseline'], ['With fewer tellers, at 100 branches', 'efficient'], ['After both changes', 'actual']], ' tellers');
  const feedback = element('p', 'feedback');
  feedback.id = 'atm-result';
  feedback.setAttribute('role', 'status');
  result.append(feedback);
  layout.append(controls, result);
  studio.append(layout);
  panel.append(studio);
  function refresh() {
    const outcome = tellers(branches.value, staff.value);
    paint([outcome.baseline, outcome.fixed, outcome.actual]);
    feedback.textContent = `${format(branches.value)} branches × ${format(staff.value)} tellers = ${format(outcome.actual)} tellers, ${signed((outcome.actual / outcome.baseline - 1) * 100)} versus the starting total.`;
  }
  refresh();
}

function mountRadiology(panel) {
  const show = element('div', 'timeline-interactive');
  show.append(element('h4', '', 'What did the trial count?'));
  const visual = element('div');
  const paint = bars(visual, [['Standard double reading', 'baseline'], ['AI-supported screening', 'efficient']], ' indexed');
  paint([100, 55.8]);
  show.append(visual, element('p', 'fine', 'Screen readings indexed to 100 in each comparison. Source: MASAI screening-performance report.'));
  panel.append(show);
}

function historicalPrediction(panel, id) {
  const configuration = {
    atm: ['If each branch needs fewer tellers, can the total number of teller jobs still rise?', ['Yes, if the number of branches rises enough.', 'No, total jobs must fall.'], 0, 'Each branch can have fewer tellers while the total rises if enough new branches open.'],
    roads: ['After more lanes open, what might happen to total driving?', ['The same number of trips will always use the road.', 'Some people may drive more or take longer trips.'], 1, 'Extra lane space can change how and where people travel. Now check what the study measured.'],
  }[id];
  if (!configuration) return;
  const [question, options, correct, explanation] = configuration;
  const field = element('fieldset', 'case-prediction');
  field.append(element('legend', '', question));
  const group = element('div', 'button-row');
  const feedback = element('p', 'feedback');
  feedback.hidden = true;
  feedback.setAttribute('role', 'status');
  options.forEach((label, index) => {
    const key = button(label, () => {
      choose(group, key);
      feedback.textContent = `${index === correct ? 'Yes.' : 'Consider how activity might change.'} ${explanation}`;
      feedback.hidden = false;
    });
    group.append(key);
  });
  field.append(group, feedback);
  panel.append(field);
}

function mountTimeline() {
  const tabs = byId('timeline-tabs');
  const cases = byId('timeline-cases');
  const buttons = [];
  const panels = [];
  const headings = ['Bottleneck', 'Innovation', 'Saving per task', 'Demand expands', 'What happened', 'Connection to rebound'];
  function select(index, focus = false) {
    buttons.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected', String(i === index));
      panels[i].hidden = i !== index;
    });
    if (focus) buttons[index].focus();
  }
  timeline.forEach((entry, index) => {
    const id = `case-${entry.id}`;
    const tab = button('', () => select(index), 'timeline-tab');
    tab.append(element('span', 'timeline-date', entry.date), element('span', '', entry.label));
    tab.id = `${id}-tab`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', id);
    const panel = element('article', 'timeline-case');
    panel.id = id;
    panel.tabIndex = 0;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    const heading = element('div', 'case-heading');
    const text = element('div');
    text.append(element('p', 'eyebrow', entry.date), element('h3', '', entry.title), element('p', '', entry.facts[0]));
    heading.append(text);
    if (entry.images.length) heading.append(images(entry.images, 'case-media'));
    panel.append(heading);
    historicalPrediction(panel, entry.id);
    if (entry.id === 'print') mountPrint(panel);
    if (entry.id === 'software') mountSoftwareEras(panel);
    if (entry.id === 'atm') mountATM(panel);
    if (entry.id === 'radiology') mountRadiology(panel);
    const story = element('div', 'case-story');
    entry.facts.forEach((fact, index) => {
      const block = element('div');
      block.append(element('h4', '', headings[index]), element('p', '', fact));
      story.append(block);
    });
    panel.append(disclosure('Read the case and evidence', story, 'expand'), disclosure('Sources and qualifications', citationList(entry.sources)));
    tabs.append(tab);
    cases.append(panel);
    buttons.push(tab);
    panels.push(panel);
  });
  tabs.addEventListener('keydown', event => {
    const current = buttons.indexOf(event.target);
    if (current < 0) return;
    const keys = {
      ArrowRight: (current + 1) % buttons.length,
      ArrowLeft: (current - 1 + buttons.length) % buttons.length,
      Home: 0, End: buttons.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select(keys[event.key], true);
  });
  select(0);
}

function mountRebound() {
  const options = byId('rebound-options');
  const paint = bars(byId('rebound-bars'), comparisonBars, ' units');
  const scenarios = [
    ['No rebound', 50, 'The efficiency saving is fully realised.'],
    ['Partial rebound', 75, 'Additional use restores half the initial saving.'],
    ['Full rebound', 100, 'All of the saving has been offset. Total use returns to 100.'],
    ['Backfire', 125, 'Use goes 25 units over the original level.'],
  ];
  const keys = scenarios.map(([label, actual], i) => button(`${label} · ${actual} units`, () => select(i)));
  function select(index) {
    const [, actual, description] = scenarios[index];
    const result = rebound(100, 50, actual);
    choose(options, keys[index]);
    paint([100, 50, actual], 125);
    countTo(byId('rebound-percent'), result.percent, 0);
    setStatus('rebound-message', description);
  }
  options.append(...keys);
  select(0);
}

function drawDemandCurve(elasticity, result) {
  const width = 520, height = 208;
  const margin = { left: 64, right: 20, top: 15, bottom: 44 };
  const x = quantity => margin.left + quantity * (width - margin.left - margin.right) / 400;
  const y = price => margin.top + (1.25 - price) * (height - margin.top - margin.bottom) / 0.75;
  const track = Array.from({ length: 49 }, (_, i) => {
    const price = 1.25 - i * (1.25 - 0.60) / 48;
    return `${i ? 'L' : 'M'}${x(quantityAtPrice(price, elasticity)).toFixed(2)} ${y(price).toFixed(2)}`;
  }).join(' ');
  const grid = [0.6, 1, 1.2].map(price => `<line class="chart-grid" x1="${margin.left}" y1="${y(price)}" x2="${x(400)}" y2="${y(price)}"/><text x="${margin.left - 9}" y="${y(price) + 5}" text-anchor="end">${price * 100}</text>`).join('');
  const ticks = [0, 100, 200, 300, 400].map(q => `<text x="${x(q)}" y="${height - 25}" text-anchor="middle">${q}</text>`).join('');
  byId('demand-curve').innerHTML = `<svg class="demand-svg" role="img" aria-labelledby="curve-title curve-desc" viewBox="0 0 ${width} ${height}"><title id="curve-title">Demand curve</title><desc id="curve-desc">Quantity changes from 100 to ${format(result.quantity)} as the price index falls from 100 to 60. The horizontal axis is quantity and the vertical axis is the price index.</desc>${grid}<path class="chart-axis" d="M${margin.left} ${margin.top}V${y(0.5)}H${x(400)}"/>${ticks}<text x="${width / 2}" y="${height - 4}" text-anchor="middle">Quantity demanded</text><text transform="translate(16 99) rotate(-90)" text-anchor="middle">Price index</text><path class="demand-path" d="${track}"/><circle class="start-dot" cx="${x(100)}" cy="${y(1)}" r="5"/><circle class="after-dot" cx="${x(result.quantity)}" cy="${y(0.6)}" r="6"/></svg>`;
}

function mountElasticity() {
  const level = range(byId('elastic-controls'), 'demand-elasticity', 'Demand elasticity', {
    min: 0, max: 2.5, step: 0.05, value: 0.7, display: value => format(value, 2),
  }, refresh);
  const compare = byId('market-presets');
  const markets = [['Relatively fixed', 0.1], ['Moderately responsive', 0.7], ['Highly responsive', 2]];
  const paint = bars(byId('elastic-bars'), comparisonBars, ' units');
  markets.forEach(([label, value]) => {
    const outcome = demand(value);
    const key = button('', () => { level.set(value); refresh(); }, 'market-row');
    key.dataset.elasticity = value;
    key.append(element('span', '', label), element('strong', '', `${format(outcome.actual)} units`));
    compare.append(key);
  });
  function refresh() {
    const outcome = demand(level.value);
    choose(compare, [...compare.children].find(node => Number(node.dataset.elasticity) === level.value));
    countTo(byId('elastic-total'), outcome.actual);
    setStatus('elastic-outcome', outcome.outcome);
    byId('elastic-outcome').dataset.outcome = outcome.outcome;
    drawDemandCurve(level.value, outcome);
    paint([outcome.baseline, outcome.fixed, outcome.actual]);
    setStatus('elastic-message', `Buyers purchase ${format(outcome.quantity)} units. Resource use changes by ${signed(outcome.change)}, with ${format(outcome.percent)}% rebound under these assumptions.`);
  }
  refresh();
}

function mountLimits() {
  constraints.forEach(([title, text, image]) => {
    const body = element('div', 'reveal-copy');
    body.append(element('p', '', text));
    if (image) body.append(imageSlot(image));
    byId('limits-list').append(disclosure(title, body, 'expand'));
  });
  const panel = byId('decision-step');
  const reset = byId('decision-reset');
  function show(id, moveFocus = false) {
    const [title, yes, no] = decisions[id];
    const prompt = element('h4', '', title);
    prompt.tabIndex = -1;
    panel.replaceChildren(prompt);
    if (no) {
      const options = element('div', 'button-row');
      options.append(button('Yes', () => show(yes, true)), button('No', () => show(no, true)));
      panel.append(options);
    } else panel.append(element('p', 'feedback', yes));
    if (moveFocus) prompt.focus({ preventScroll: true });
    reset.hidden = id === 'human';
  }
  reset.addEventListener('click', () => show('human', true));
  show('human');
}

function mountAI() {
  const passThrough = range(byId('legal-controls'), 'legal-pass-through', 'Cost savings passed on', {
    min: 0, max: 100, step: 1, value: 50, display: value => `${value}%`,
  }, refreshLegal);
  const plot = bars(byId('legal-bars'), [['Before AI', 'baseline'], ['Efficiency with 10 matters', 'efficient'], ['With affordable matters', 'actual']], ' hours');
  function refreshLegal() {
    const result = legal(passThrough.value);
    setStatus('legal-fee', `$${format(result.fee, 2)}`);
    setStatus('legal-matters', format(result.matters));
    setStatus('legal-hours', format(result.actual));
    plot([result.baseline, result.fixed, result.actual]);
    setStatus('legal-message', `${result.matters - 10} additional matters meet the budget threshold. Total paid hours change by ${signed(result.change)} in this example.`);
  }
  refreshLegal();

  const controls = byId('software-controls');
  const speed = range(controls, 'software-speed', 'Developer productivity', {
    min: 1, max: 4, step: 0.1, value: 1, display: value => `${format(value)}×`,
  }, refreshSoftware);
  const substitution = range(controls, 'software-substitution', 'Implementation delegated to AI', {
    min: 0, max: 100, step: 1, value: 0, display: value => `${value}%`,
  }, refreshSoftware);
  const baseline = software(1, 0);
  const totals = element('p', 'software-total');
  totals.id = 'software-totals';
  totals.setAttribute('role', 'status');
  const barsEl = element('div');
  const softwareChart = bars(barsEl, [['Baseline human hours', 'baseline'], ['Scenario human hours', 'actual']], ' hours');
  const list = byId('software-projects');
  const projectRows = baseline.projects.map(project => {
    const item = element('li');
    const copy = element('div');
    const followUp = element('p', 'fine', project.followUp);
    copy.append(element('strong', '', project.name), followUp);
    const detail = element('div', 'project-data');
    item.append(copy, detail);
    list.append(item);
    return { item, detail, followUp };
  });
  byId('software-summary').append(totals, barsEl);
  function refreshSoftware() {
    const outcome = software(speed.value, substitution.value);
    setStatus('software-totals', `${outcome.count} of ${outcome.projects.length} projects fit their budgets · ${format(outcome.hours)} human hours · ${signed((outcome.hours / baseline.hours - 1) * 100)} vs. baseline`);
    softwareChart([baseline.hours, outcome.hours]);
    outcome.projects.forEach((project, index) => {
      const { item, detail, followUp } = projectRows[index];
      followUp.hidden = !project.viable;
      item.classList.toggle('viable', project.viable);
      const state = project.viable ? 'Viable' : 'Over budget';
      detail.replaceChildren(element('strong', '', state), element('span', '', `$${format(project.cost, 0)} / $${format(project.budget, 0)}`));
    });
  }
  byId('software-reset').addEventListener('click', () => {
    speed.set(1);
    substitution.set(0);
    refreshSoftware();
  });
  refreshSoftware();
}

function mountQuiz() {
  const panel = byId('quiz-panel');
  let index = 0;
  let score = 0;
  function show(focus = false) {
    const heading = element('h3', '', index >= quiz.length ? 'Quiz complete' : quiz[index].question);
    heading.tabIndex = -1;
    if (index >= quiz.length) {
      const total = element('p', 'quiz-score', `${score} / ${quiz.length} correct`);
      panel.replaceChildren(heading, total, button('Retry the quiz', () => { index = 0; score = 0; show(true); }));
      panel.classList.add('complete');
    } else {
      const current = quiz[index];
      const choices = element('div', 'choices');
      const feedback = element('p', 'feedback');
      feedback.hidden = true;
      feedback.setAttribute('role', 'status');
      const next = button(index === quiz.length - 1 ? 'See your result' : 'Next question', () => { index++; show(true); });
      next.hidden = true;
      let answered = false;
      current.answers.forEach((answer, selected) => {
        const choice = button(answer, () => {
          if (answered) return;
          answered = true;
          choose(choices, choice);
          [...choices.children].forEach(key => key.setAttribute('aria-disabled', 'true'));
          if (selected === current.correct) score++;
          feedback.textContent = `${selected === current.correct ? 'Correct.' : 'Here’s the reasoning.'} ${current.why}`;
          feedback.hidden = false;
          next.hidden = false;
        });
        choices.append(choice);
      });
      panel.classList.remove('complete');
      panel.replaceChildren(element('p', 'eyebrow', `Question ${index + 1} of ${quiz.length}`), heading, choices, feedback, next);
    }
    if (focus) heading.focus({ preventScroll: true });
  }
  show();
}

const updateHistory = mountHistory();
mountSteam();
mountMechanism();
mountTimeline();
mountRebound();
mountElasticity();
mountLimits();
mountAI();
mountQuiz();

const updateProgress = chapterProgress();
let scrollFrame = 0;
function updateOnScroll() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    updateProgress();
    updateHistory();
  });
}
addEventListener('scroll', updateOnScroll, { passive: true });
addEventListener('resize', updateOnScroll);
updateOnScroll();

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: 0.25 });
  document.querySelectorAll('.hero-question, .flow, .forces, .legal-flow').forEach(target => reveal.observe(target));
}
