import { icon } from './art.mjs';

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const decimals = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compactUsd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
});
const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (text) => String(text).replace(/[&<>"']/g, char => replacements[char]);
export const num = value => whole.format(value);
export const one = value => decimals.format(value);
export const money = value => usd.format(value);
export const shortMoney = value => compactUsd.format(value);
export const signedMoney = value => (value > 0 ? '+' : '') + shortMoney(value);
export const pct = value => `${one(value * 100)}%`;
export const signed = (value, format = num) => (value > 0 ? '+' : '') + format(value);
export const change = (value, baseline) => baseline ? signed(value / baseline - 1, pct) : '—';

export function button(label, action, { value, style = '', symbol, disabled = false, pressed, key = '' } = {}) {
  return `<button class="btn ${style}" type="button" data-action="${action}"${value === undefined ? '' : ` data-value="${escape(value)}"`}
    ${disabled ? ' disabled' : ''}${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}${key ? ` data-key="${key}"` : ''}>
    ${symbol ? icon(symbol, 19) : ''}<span>${escape(label)}</span></button>`;
}

const graphColors = ['#ddffa2', '#b9a0f9', '#6ee0c6', '#ffad83'];

export function trendChart(title, records, series, format, baseline = null) {
  const values = series.flatMap(series => records.map(series.value));
  const max = Math.max(baseline ?? 0, ...values);
  const min = Math.min(baseline ?? 0, ...values);
  const left = 72;
  const tickSpan = Math.max(1, max - min);
  const ceiling = max + tickSpan * .09;
  const floor = min - tickSpan * .09;
  const x = i => left + i * (535 - left) / Math.max(1, records.length - 1);
  const y = value => 141 - (value - floor) * 106 / (ceiling - floor);
  const ticks = [max, (max + min) / 2, min].map(value => `<path d="M${left} ${y(value)}H540" class="chart-grid"/>`).join('');
  const guide = baseline ?? (min < 0 && max > 0 ? 0 : null);
  const anchor = guide === null ? '' : `<path d="M${left} ${y(guide)}H540" class="chart-baseline"/>`;
  const labels = records.map((record, i) =>
    (records.length < 7 || i === 0 || i === records.length - 1 || i % 2 === 1) ?
      `<text x="${x(i)}" y="163" text-anchor="middle">Y${record.year}</text>` : '').join('');
  const plots = series.map((plot, i) => {
    const color = plot.color || graphColors[i];
    const points = records.map((record, index) => [x(index), y(plot.value(record))]);
    const path = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
    return `<g class="chart-series" style="--plot:${color}">${i===0 && records.length>1 ?
      `<polygon class="chart-area" points="${points[0][0]},141 ${path} ${points.at(-1)[0]},141"/>` : ''}
      <polyline points="${path}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>
      ${points.map(([px,py],j)=>`<circle cx="${px}" cy="${py}" r="4.25" fill="${color}" stroke="#17182b" stroke-width="1.7">
      <title>Year ${records[j].year} · ${escape(plot.name)} · ${escape(format(plot.value(records[j])))}</title></circle>`).join('')}</g>`;
  }).join('');
  return `<figure class="trend">
    <figcaption>${escape(title)}<small>${baseline === null ? '' : 'Same-year no-AI baseline = 100'}</small></figcaption>
    <div class="chart-key">${series.map((plot,i)=>`<span style="--plot:${plot.color || graphColors[i]}">${escape(plot.name)}</span>`).join('')}</div>
    <svg viewBox="0 0 552 170" role="img" aria-label="${escape(title)}. Year ${records.at(-1).year}, ${series.map(plot=>escape(plot.name + ' ' + format(plot.value(records.at(-1))))).join(', ')}.">
      ${ticks}${anchor}${plots}${labels}<text x="${left-4}" y="${y(max)+4}" text-anchor="end">${escape(format(max))}</text>
      ${tickSpan>0 ? `<text x="${left-4}" y="${y(min)+4}" text-anchor="end">${escape(format(min))}</text>` : ''}
    </svg></figure>`;
}

export function districtBars(result) {
  const stage = result.district;
  const bars = [
    ['Without AI', stage.before, 'plain'], ['AI, old docket', stage.fixed, 'violet'], ['AI, demand responds', stage.after, 'mint'],
  ];
  const max = Math.max(...bars.map(row=>row[1]));
  return `<div class="work-bars" aria-label="District required hours comparisons">
    ${bars.map(([label,value,tone])=>`<div class="work-bar ${tone}"><div><span>${label}</span><b title="${num(value)} human hours">${num(value)} h</b></div><span class="work-track"><i style="--fill:${100 * value/max}%"></i></span></div>`).join('')}
    </div>`;
}
