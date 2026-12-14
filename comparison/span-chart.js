'use strict';

(() => {
  const host = document.querySelector('#scenario-spans');
  const names = ['Low scenario', 'Central estimate', 'High scenario'];
  const classes = ['low', 'central', 'high'];
  const reboundText = value => value === null ? 'Undefined' : percent(value);
  const percent = value => (Object.is(value, -0) ? 0 : value).toFixed(2) + '%';
  const signed = value => (value > 0 ? '+' : '') + percent(value);
  const finite = comparisonSpanData.flatMap(study => study.markers)
    .map(marker => marker?.rebound).filter(Number.isFinite);

  // A single scale includes both reference points and every finite scenario.
  const min = Math.floor(Math.min(0, ...finite) / 25) * 25 - 8;
  const max = Math.ceil(Math.max(100, ...finite) / 25) * 25 + 8;
  const position = value => 100 * (value - min) / (max - min) + '%';
  const ticks = [];
  for (let tick = Math.ceil(min / 50) * 50; tick <= max; tick += 50) ticks.push(tick);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function table(headings, rows, label) {
    const scroll = element('div', 'comparison-scroll');
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', label);
    const table = element('table');
    const head = table.createTHead().insertRow();
    for (const heading of headings) {
      const th = element('th', '', heading);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      const th = element('th', '', row[0]);
      th.scope = 'row';
      tr.append(th);
      for (const value of row.slice(1)) tr.insertCell().textContent = value;
    }
    scroll.append(table);
    return scroll;
  }

  const options = element('details', 'span-disclosure');
  options.append(element('summary', '', 'What changes between scenarios?'));
  const selector = element('select');
  selector.id = 'span-occupation';
  const selectorLabel = element('label', 'span-selector-label', 'Occupation');
  selectorLabel.htmlFor = selector.id;
  const scenarioDetails = element('div', 'span-detail');
  options.append(selectorLabel, selector, scenarioDetails);
  for (const study of comparisonSpanData) {
    const option = element('option', '', study.label);
    option.value = study.key;
    selector.append(option);
  }

  function valueText(value, unit) {
    if (value === null) return '—';
    if (unit === 'percent') return percent(value * 100);
    if (unit === 'baseline') return percent(value * 100) + ' of baseline';
    if (unit === 'ratio') return Number(value.toFixed(4)).toString();
    return value;
  }

  function showStudy(study) {
    selector.value = study.key;
    const text = element('p', 'span-source', study.source + ' ');
    const link = element('a', '', 'Open detailed study');
    link.href = '../occupations/' + (study.slug === 'software-development' ? 'software-developers' : study.slug === 'graphic-design' ? 'graphic-designers' : study.slug === 'customer-service' ? 'customer-service-representatives' : study.slug === 'translation' ? 'written-translation' : study.slug) + '/';
    text.append(link);
    const inputs = study.inputs.map(({label,unit,values}) => [label, ...values.map(value => valueText(value, unit))]);
    const missing = study.markers.flatMap((marker,i) => marker ? [] : [names[i]]);
    scenarioDetails.replaceChildren(text);
    if (missing.length) scenarioDetails.append(element('p', '', 'Insufficient scenario evidence for: ' + missing.join(', ') + '.'));
    if (inputs.length) {
      scenarioDetails.append(table(['Input that changes', 'Low', 'Central', 'High'], inputs, 'Changing inputs for ' + study.label));
    }
  }
  selector.addEventListener('change', () => showStudy(comparisonSpanData.find(study => study.key === selector.value)));
  showStudy(comparisonSpanData[0]);

  const figure = element('section', 'span-figure');
  figure.setAttribute('aria-labelledby', 'span-title');
  const heading = element('h2', '', 'Can additional demand restore the hours AI saves?');
  heading.id = 'span-title';
  const note = element('p', 'span-note', 'Existing services only. Each occupation keeps its central productivity and starts with the same hours saved in all three cases.');
  const legend = element('ul', 'span-legend');
  for (const [i,name] of names.entries()) {
    const item = element('li');
    const shape = element('span', 'span-symbol ' + classes[i]);
    shape.setAttribute('aria-hidden', 'true');
    item.append(shape, document.createTextNode(name));
    legend.append(item);
  }
  const guide = element('p', 'span-note', 'Lines connect the selected scenarios. At 100%, final paid hours equal baseline. To the right, paid hours rise above baseline.');
  figure.append(heading, note, legend, guide);

  const plot = element('div', 'span-plot');
  const axis = element('div', 'span-grid span-axis');
  const axisTrack = element('div', 'span-track span-axis-track');
  axis.append(element('span', 'span-axis-spacer'), axisTrack);
  for (const tick of ticks) {
    const tickLabel = element('span', 'span-tick' + (tick === 100 ? ' full' : ''), tick === 100 ? '100% · Full rebound' : tick + '%');
    tickLabel.style.left = position(tick);
    if (tick === 0 || tick === ticks[0] || tick === ticks.at(-1)) tickLabel.dataset.reference = "";
    axisTrack.append(tickLabel);
  }
  plot.append(axis);
  const tips = [];
  let pinned = null;

  function showTip(button, tip, label) {
    for (const other of tips) other.hidden = other !== tip;
    tip.textContent = label;
    const track = button.parentElement;
    tip.style.left = Math.max(0, Math.min(button.offsetLeft - 105, track.clientWidth - tip.offsetWidth)) + 'px';
  }

  function hideTips() {
    for (const tip of tips) tip.hidden = true;
    pinned = null;
  }

  for (const study of comparisonSpanData) {
    const row = element('div', 'span-grid span-row');
    const label = element('button', 'span-row-name', study.label);
    label.type = 'button';
    label.setAttribute('aria-label', 'Show scenario inputs for ' + study.label);
    label.addEventListener('click', () => {
      showStudy(study);
      options.open = true;
      selector.focus();
    });
    row.append(label);

    const track = element('div', 'span-track span-row-track');
    const tip = element('div', 'span-tip');
    tip.hidden = true;
    tip.setAttribute('aria-hidden', 'true');

    for (const tick of ticks) {
      const line = element('span', 'span-gridline' + (tick === 100 ? ' full' : tick === 0 ? ' zero' : ''));
      line.style.left = position(tick);
      track.append(line);
    }

    const values = [study.markers[0], study.markers[2]].map(marker => marker?.rebound).filter(Number.isFinite);
    if (values.length === 2) {
      const line = element('span', 'span-range');
      line.style.left = position(Math.min(...values));
      line.style.right = 'calc(100% - ' + position(Math.max(...values)) + ')';
      track.append(line);
    }

    const markerPositions = [];
    for (const [i,marker] of study.markers.entries()) {
      if (!marker || marker.rebound === null) continue;
      const markerButton = element('button', 'span-marker ' + classes[i]);
      markerButton.type = 'button';
      markerButton.style.left = position(marker.rebound);
      markerButton.append(element('span', 'span-symbol ' + classes[i]));
      if (i === 1) markerButton.append(element('span', 'span-central-number', percent(marker.rebound)));
      const description = study.label + ' · ' + names[i] + (i === 1 ? '' : ' (' + marker.name + ')') +
        ' · ' + reboundText(marker.rebound) + ' rebound · ' + signed(marker.net) + ' paid hours vs. baseline';
      markerButton.setAttribute('aria-label', description);

      markerButton.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' && !pinned) showTip(markerButton, tip, description);
      });
      markerButton.addEventListener('pointerleave', () => {
        if (!pinned && document.activeElement !== markerButton) tip.hidden = true;
      });
      markerButton.addEventListener('focus', () => {
        pinned = null;
        showTip(markerButton, tip, description);
      });
      markerButton.addEventListener('blur', () => {
        if (pinned !== markerButton) tip.hidden = true;
      });
      markerButton.addEventListener('click', () => {
        if (pinned === markerButton) hideTips();
        else {
          pinned = markerButton;
          showTip(markerButton, tip, description);
        }
      });

      track.append(markerButton);
      tips.push(tip);
      markerPositions.push({button:markerButton, value:marker.rebound, index:i});
    }
    track.append(tip);
    row.append(track);
    plot.append(row);

    // Use a vertical lane and a leader only when markers' touch targets could overlap.
    new ResizeObserver(() => {
      for (const {button,value,index} of markerPositions) {
        const collision = markerPositions.some(other => other.index !== index &&
          Math.abs(value - other.value) / (max - min) * track.clientWidth < 44);
        const shift = collision ? (index === 0 ? -29 : index === 2 ? 29 : 0) : 0;
        button.style.setProperty('--shift', shift + 'px');
        button.classList.toggle('raised', shift < 0);
        button.classList.toggle('lowered', shift > 0);
      }
    }).observe(track);
  }

  const values = element('details', 'span-disclosure');
  values.append(element('summary', '', 'Chart values'));
  const exact = element('p', 'span-note', 'Values are shown to six decimal places. Marker positions use the unrounded calculations.');
  const six = value => value === null ? 'Undefined' : (value + 0).toFixed(6) + '%';
  values.append(exact, table(
    ['Occupation or portfolio', 'Scenario', 'Initial hours saved (% of baseline)', 'Hours restored (% of initial saving)', 'Net change in paid human hours (%)'],
    comparisonSpanData.flatMap(study => study.markers.map((marker,i) => [study.label,
      marker && i !== 1 ? names[i] + ' · ' + marker.name : names[i],
      ...(marker ? [six(marker.initial), six(marker.rebound), six(marker.net)] : ['—','Insufficient evidence','—'])])),
    'Exact comparison chart values'
  ));

  figure.append(plot, element('p', 'span-axis-title', 'Share of initially saved human hours restored (%)'));
  host.append(figure, options, values);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideTips();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.span-marker')) hideTips();
  });
})();
