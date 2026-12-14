'use strict';
// Presentation only. ScenarioModel remains the single calculation engine.
const storyResults=document.querySelector('.pg-results'),storyPanel=document.createElement('article');
storyPanel.className='rebound-centrepiece';storyPanel.innerHTML='<div class="story-heading"><div aria-live="polite" aria-atomic="true"><p class="story-context">All modeled work · paid human hours / year</p><h2 id="story-rebound"></h2><p id="story-net"></p></div><button type="button" class="graph-info" data-graph-info="rebound" aria-label="Explain saved hours returning">i</button></div><div id="story-chart"></div><div id="story-bar-detail" class="story-bar-detail" role="status">Select a bar or its label for its exact value and explanation.</div><p class="story-account" id="story-account"></p>';
storyResults.prepend(storyPanel);
const tide = document.createElement('div');
tide.className = 'rebound-tide';
tide.hidden = true;
tide.innerHTML = `
  <div class="tide-track" aria-hidden="true">
    <div class="tide-fill"><span class="tide-crest"></span></div>
    <span class="tide-threshold"></span>
  </div>
  <div class="tide-labels" aria-hidden="true"><span>0%</span><span class="tide-scale"></span></div>
  <p class="tide-note" hidden></p>`;
storyPanel.prepend(tide);
const tideNote = tide.querySelector('.tide-note');
const tideScale = tide.querySelector('.tide-scale');

function updateReboundTide(result) {
  const rebound = result.totalRebound;
  tide.hidden = !result.valid || !result.totalValid || !Number.isFinite(rebound);
  if (tide.hidden) return;

  const aboveBaseline = rebound > 100 + 1e-7;
  const scale = aboveBaseline ? Math.max(150, Math.ceil(rebound / 50) * 50) : 100;
  const fill = Math.max(0, Math.min(100, 100 * (rebound / scale)));
  tide.style.setProperty('--tide-fill', fill + '%');
  tide.style.setProperty('--tide-full', (10000 / scale) + '%');
  tide.toggleAttribute('data-filled', fill > 0);
  tide.toggleAttribute('data-overflow', aboveBaseline);
  tideScale.textContent = aboveBaseline ? format(scale) + '%' : '100% restored';
  tideNote.hidden = !aboveBaseline && rebound >= 0;
  tideNote.textContent = aboveBaseline ? 'Dashed line marks 100% restored.' :
    rebound < 0 ? 'Rebound: −' + format(-rebound) + '%.' : '';
}

const oldHoursCard=$('pg-hours').closest('article'),stageDisclosure=document.createElement('details');stageDisclosure.className='stage-comparison';stageDisclosure.innerHTML='<summary>Compare the stages in total human hours</summary>';stageDisclosure.append(oldHoursCard);$('economic-graphs').append(stageDisclosure);
document.querySelector('.pg-rebound-strip').hidden=true;document.querySelector('.pg-outcome').hidden=true;
document.querySelector('.pg-orientation').textContent='Move a slider to see how saved hours and additional work change the result.';
$('calculation-steps').querySelector('summary').textContent='How this is calculated';
storyResults.after($('status'));
let previousStory=null,storyDrag=false,storyEndTimer,storySnapshot=null,storyLast=null;
const exactHours=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:6}).format(n);
const roundedHours=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
function signedHours(n,exact=false){return (n>0?'+':n<0?'−':'')+(exact?exactHours(Math.abs(n)):roundedHours(Math.abs(n)));}
function drawStory(){
 const r=SM.calculate(scenario),box=$('story-chart');$('story-rebound').textContent=ReboundStory.headline(r);
 updateReboundTide(r);
 document.querySelectorAll('.bar-variable-help').forEach(x=>x.remove());violetSliders();
 if(!r.valid){box.textContent=r.errors.join(' ');$('story-bar-detail').textContent='Correct the active inputs to restore the chart.';$('story-net').textContent='Results wait for valid active inputs.';$('story-account').textContent='';$('pg-mobile').textContent='Check scenario inputs';return;}
 $('story-net').textContent=!r.totalValid?'Final paid hours are pending a valid benchmark.':Math.abs(r.net)<1e-9?'Paid human hours return to baseline.':`Paid human hours ${r.net>0?'rise':'fall'} ${format(Math.abs(r.net)*100)}% overall.`;
 const data=ReboundStory.stages(r),W=Math.max(310,box.clientWidth),H=W<450?270:250,lay=ReboundStory.layout(data,previousStory||[],W,H),y=lay.y,baseY=y(r.H0),last=lay.bars.at(-1),e=escapeHTML;
 let body='';for(const v of [0,r.H0/2,r.H0])body+=`<line x1="${lay.left}" x2="${W-15}" y1="${y(v)}" y2="${y(v)}" class="story-grid"/><text x="${lay.left-7}" y="${y(v)+4}" text-anchor="end" class="story-axis">${roundedHours(v)}</text>`;
 body+=`<line x1="${lay.bars[0].x}" x2="${last.x+last.width+12}" y1="${baseY}" y2="${baseY}" class="story-baseline"/>`;
 for(const d of lay.ghosts)body+=`<rect x="${d.x}" y="${d.y}" width="${d.width}" height="${Math.max(1,d.height)}" class="story-ghost"/>`;
 lay.bars.forEach((d,i)=>{if(i>0&&d.id!=='final'){const prev=lay.bars[i-1];body+=`<line x1="${prev.x+prev.width}" x2="${d.x}" y1="${y(d.from)}" y2="${y(d.from)}" class="story-connector"/>`;}
 let label=(d.id==='saved'||d.id==='restored'||d.id==='new')?signedHours(d.value):roundedHours(d.value);if(W<450&&Math.abs(d.value)>=10000)label=(['saved','restored','new'].includes(d.id)?(d.value<0?'−':d.value>0?'+':''):'')+new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(Math.abs(d.value));
 body+=`<g role="button" tabindex="0" data-story-stage="${d.id}" aria-label="${e(d.label+': '+signedHours(d.value,true)+' hours. '+d.explanation)}" aria-describedby="story-bar-detail"><title>${e(d.label+': '+exactHours(d.value)+' hours. '+d.explanation)}</title><rect class="story-hit" x="${d.x-5}" y="${Math.max(0,d.y-32)}" width="${d.width+10}" height="${H-Math.max(0,d.y-32)}"/><rect class="story-bar" x="${d.x}" y="${d.y}" width="${d.width}" height="${Math.max(1,d.height)}" rx="3" fill="${d.color}"/><text x="${d.x+d.width/2}" y="${Math.max(21,d.y-10)}" text-anchor="middle" class="story-value" style="fill:${d.color};${W<450&&data.length>4?'font-size:15px':''}">${label}</text><text x="${d.x+d.width/2}" y="${H-31}" text-anchor="middle" class="story-label">${W<450?(d.id==='saved'?['Saved','by AI']:d.label.split(' ')).map((word,j)=>`<tspan x="${d.x+d.width/2}" dy="${j?13:0}">${e(word)}</tspan>`).join(''):e(d.label)}</text></g>`;});
 if(r.totalValid){const delta=r.Htotal-r.H0,gapY=y(r.Htotal),bx=last.x+last.width+9,by=(baseY+gapY)/2,labelX=bx+7;
 body+=`<path d="M${bx-4} ${baseY} H${bx+3} M${bx} ${baseY} V${gapY} M${bx-4} ${gapY} H${bx+3}" class="story-gap"/><line x1="${bx+3}" x2="${labelX+3}" y1="${by}" y2="${by}" class="story-gap"/><text x="${labelX}" y="${by-17}" class="story-gap-label">${Math.abs(delta)>1e-8&&Math.abs(delta)<1?format(Math.abs(delta)):roundedHours(Math.abs(delta))}<tspan x="${labelX}" dy="15">${Math.abs(delta)<1e-8?'net change':delta>0?'more hours':'fewer hours'}</tspan></text>`;}
 box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Rebound waterfall: ${e(data.map(d=>d.label+' '+exactHours(d.value)+' hours').join('; '))}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
 $('story-account').textContent=`${roundedHours(r.H0)} baseline − ${roundedHours(r.S)} saved ${signedHours(r.Hexisting-r.Hfixed)} restored${r.Hnew>0?' '+signedHours(r.Hnew)+' from new services':''} = ${r.totalValid?roundedHours(r.Htotal)+' final hours':'existing-work hours only'}. `+(r.totalRebound===null?'Rebound is undefined because no initial hours are saved.':'Rebound divides hours brought back by hours initially saved.');
 $('pg-mobile').textContent=`${roundedHours(r.Hexisting-r.Hfixed+(r.Hnew||0))} hours restored · ${r.totalValid?(r.net>0?'+':r.net<0?'−':'')+format(Math.abs(r.net)*100)+'% net':'total pending'}`;
 storyLast=data;
 if(storySnapshot!==SM.serialize(scenario)){$('story-bar-detail').textContent='Select a bar or its label for its exact value and explanation.';storySnapshot=SM.serialize(scenario);}
 violetSliders();
}
function showStoryBar(target){const item=storyLast?.find(d=>d.id===target.dataset.storyStage);if(item)$('story-bar-detail').textContent=`${item.label}: ${exactHours(item.value)} hours. ${item.explanation}`;}
boxStoryEvents();function boxStoryEvents(){const box=$('story-chart');box.addEventListener('click',ev=>{const b=ev.target.closest('[data-story-stage]');if(b)showStoryBar(b);});box.addEventListener('focusin',ev=>{const b=ev.target.closest('[data-story-stage]');if(b)showStoryBar(b);});box.addEventListener('keydown',ev=>{if(['Enter',' '].includes(ev.key)){const b=ev.target.closest('[data-story-stage]');if(b){ev.preventDefault();showStoryBar(b);}}});}
function violetSliders(){document.querySelectorAll('input[type=range][data-path]').forEach(input=>{const f=Math.max(0,Math.min(1,(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min)||1))),color=input.disabled?'#9aa4ac':'#6945E8';input.style.setProperty('--slider-ink',color);input.style.background=`linear-gradient(to right,${color} ${f*100}%,#E2DEEA ${f*100}%)`;});}
function startStoryChange(event){const input=event.target;if(!input.matches('input[data-path]')||input.disabled)return;if(event.type==='keydown'&&!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(event.key))return;if(!previousStory)previousStory=ReboundStory.stages(SM.calculate(scenario));clearTimeout(storyEndTimer);if(event.type==='pointerdown')storyDrag=true;}
document.addEventListener('pointerdown',startStoryChange,true);document.addEventListener('keydown',startStoryChange,true);
function endStoryChange(){storyDrag=false;clearTimeout(storyEndTimer);storyEndTimer=setTimeout(()=>{previousStory=null;drawStory();},1000);}
document.addEventListener('pointerup',endStoryChange);document.addEventListener('pointercancel',endStoryChange);
document.addEventListener('input',event=>{const input=event.target;if(!input.matches('input[data-path]')||input.disabled)return;const c=input.closest('.control'),bubble=c?.querySelector('.slider-feedback'),range=c?.querySelector('input[type=range]');if(bubble&&range){const f=(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min)||1),cr=c.getBoundingClientRect(),rr=range.getBoundingClientRect();bubble.style.left=(rr.left-cr.left+Math.max(0,Math.min(1,f))*rr.width)+'px';bubble.style.right='auto';bubble.style.top=(rr.top-cr.top-22)+'px';}if(!storyDrag)endStoryChange();});
// Present each active assumption group in place as a titled section.
const storyOldEditor = renderEditor;
renderEditor = function () {
  storyOldEditor();
  for (const disclosure of document.querySelectorAll('#editor > details')) {
    const summary = disclosure.querySelector(':scope > summary');
    const worksheet = disclosure.querySelector(':scope > .worksheet');
    if (!summary || !worksheet) continue;
    const heading = document.createElement('h3');
    heading.textContent = summary.textContent;
    worksheet.prepend(heading);
    disclosure.replaceWith(worksheet);
  }

  const workSheet = document.querySelector('#editor > .worksheet');
  if (workSheet && scenario.segments[active]?.type === 'market') {
    const column = document.createElement('div');
    column.className = 'work-service-column';
    workSheet.replaceWith(column);
    const figure = document.createElement('figure');
    figure.className = 'playground-kangaroo';
    figure.innerHTML = `
      <img src="./playground-kangaroo.webp" alt="Red kangaroo standing in grass" width="680" height="453" loading="lazy" decoding="async">`;
    column.append(workSheet, figure);
  }
  violetSliders();
};
const storyOldDraw=drawPlayground;drawPlayground=function(){storyOldDraw();drawStory();};
// Definitions lead with the practical explanation. Implementation details stay optional.
const storyOldDetail=refreshDetail;refreshDetail=function(focus=true){storyOldDetail(focus);if(!focus||!detailPath||!currentInput(detailPath))return;const body=$('pg-detail-body'),parameter=body.querySelector('p.small'),eq=[...body.querySelectorAll('h3')].find(x=>x.textContent==='Equation context');const technical=document.createElement('details');technical.className='technical-details';technical.innerHTML='<summary>Technical details</summary>';if(parameter)technical.append(parameter);if(eq){const text=eq.nextElementSibling;technical.append(eq);if(text)technical.append(text);}body.append(technical);const lead=[...body.children].find(x=>x.tagName==='P'&&!x.className);if(lead){if(detailPath.endsWith('.time.three.g'))lead.innerHTML='A <strong>25% productivity gain turns one hour of assisted work into 48 minutes</strong> (0.8 hours), at comparable quality. Include checking and correction time. This slider changes how fast people complete the work receiving AI assistance.';body.prepend(lead);}};
// Comparison labels themselves disclose definitions; no repeated row of info icons.
comparisonBars=function(box,data,{indexed=false}={}){const W=Math.max(280,box.clientWidth),H=data.length*70+30,L=8,R=68,max=Math.max(...data.map(d=>d.value||0),indexed?100:1)*1.08,plot=W-L-R,ref=indexed?100:data[0]?.value,colors=indexed?['#B3A0E4','#009F91','#8B70C9']:['#CFC5EA','#B3A0E4','#46BFA4','#8B70C9'];let out='';const refX=L+plot*ref/max;out+=`<line x1="${refX}" x2="${refX}" y1="5" y2="${H-12}" stroke="#A19AAE" stroke-dasharray="3 4"/>`;
 data.forEach((d,i)=>{const y=18+i*70,x=L+plot*(d.value||0)/max,key=['baseline','fixed','existing','newuses'][i],interaction=indexed?'':`role="button" tabindex="0" data-graph-info="${key}" aria-label="Explain ${d.name}" aria-expanded="false" aria-controls="pg-drawer"`;out+=`<g ${interaction}><text x="${L}" y="${y}" class="support-label${indexed?'':' clickable-chart-label'}">${escapeHTML(d.name)}</text><rect x="${L}" y="${y+13}" width="${plot*(d.value||0)/max}" height="20" fill="${colors[i]}" rx="2"/><text x="${x+7}" y="${y+29}" class="support-value">${d.value===null?'Pending':format(d.value)}</text></g>`;});return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${escapeHTML(data.map(d=>d.name+': '+format(d.value)).join('; '))}" xmlns="http://www.w3.org/2000/svg">${out}</svg>`;};
document.addEventListener('keydown',event=>{const label=event.target.closest('g[data-graph-info]');if(label&&['Enter',' '].includes(event.key)){event.preventDefault();label.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
const storySticky=new IntersectionObserver(entries=>{document.body.classList.toggle('story-offscreen',!entries[0].isIntersecting);},{threshold:0});storySticky.observe(storyPanel);
renderEditor();renderResults();

if(location.hash==='#audit')$('calculation-steps').open=true;
