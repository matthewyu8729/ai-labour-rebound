'use strict';
let activeEconomicGraph='demand';
const graphColors={existing:'#0b7264',total:'#c54b30',baseline:'#33488c',saving:'#849cb9'};
const graphDescriptions={
 demand:['The price-to-purchases connection','Price is on the vertical axis; annual purchases are on the horizontal axis. The two dots show the same demand curve before and after AI.'],
 heatmap:['How much rebound across different assumptions?','The horizontal axis varies demand elasticity; the vertical axis varies dollar cost pass-through. Compare the two maps to see how much assumed new services add.'],
 waterfall:['Where the final human-hours total comes from','Start with baseline hours, subtract the initial AI saving, then add the existing-demand response and assumed new-service hours.'],
 sales:['How many extra sales restore the saved hours?','Each extra existing-service sale uses the same post-AI human hours. This line shows total existing-service hours at different sales growth rates.'],
 market:['How much does the conclusion depend on new services?','Existing-service hours stay fixed. Only assumed new-service revenue changes along the horizontal axis.'],
 productivity:['Does stronger AI mean more or less human work?','Only the productivity gain on assisted work varies here. The two lines show required hours, not rebound percentages.']
};
function graphNumber(v){if(!Number.isFinite(v))return '—';if(Math.abs(v)>=1e9)return (v/1e9).toFixed(1)+'bn';if(Math.abs(v)>=1e6)return (v/1e6).toFixed(1)+'m';if(Math.abs(v)>=1e4)return (v/1e3).toFixed(1)+'k';return new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(v);}
function graphLegend(items){return items.map(([color,label])=>`<span><i style="background:${color}"></i>${label}</span>`).join('');}
function graphSVG(w,h,body,label){return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><style>text{font:14px ui-sans-serif,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;fill:#526773}</style>${body}</svg>`;}
// Shared plot geometry ensures labels retain readable sizes at narrow widths.
function lineGraph(container,series,{xlabel,ylabel,reference=null,markers=[],xmin=0,xmax=null,zero=true}){
 const W=Math.max(290,container.clientWidth),H=355,L=68,R=22,T=40,B=68;
 const finite=series.flatMap(s=>s.points.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
 const xs=finite.map(p=>p.x),ys=finite.map(p=>p.y);
 if(!finite.length)return '<p class="small">No finite values are available in this range.</p>';
 xmax=xmax??Math.max(...xs);if(xmax<=xmin)xmax=xmin+1;
 let ymin=Math.min(...ys,...(zero?[0]:[]),...(reference!==null?[reference]:[])),ymax=Math.max(...ys,...(reference!==null?[reference]:[]));
 if(ymax===ymin)ymax=ymin+1;const pad=(ymax-ymin)*.1;ymin-=zero&&ymin===0?0:pad;ymax+=pad;
 const x=v=>L+(v-xmin)/(xmax-xmin)*(W-L-R),y=v=>T+(ymax-v)/(ymax-ymin)*(H-T-B);
 let out=`<text x="${L}" y="18" style="font-weight:650">${ylabel}</text>`;
 for(let i=0;i<=4;i++){const v=ymin+(ymax-ymin)*i/4;out+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e7ef"/><text x="${L-9}" y="${y(v)+5}" text-anchor="end">${graphNumber(v)}</text>`;const xv=xmin+(xmax-xmin)*i/4;out+=`<text x="${x(xv)}" y="${H-B+26}" text-anchor="middle">${graphNumber(xv)}</text>`;}
 if(reference!==null)out+=`<line x1="${L}" x2="${W-R}" y1="${y(reference)}" y2="${y(reference)}" stroke="${graphColors.baseline}" stroke-dasharray="6 5"/><text x="${W-R}" y="${y(reference)-7}" text-anchor="end" style="font-size:12px">Baseline hours</text>`;
 for(const s of series){let path='',pen=false;for(const p of s.points){if(!Number.isFinite(p.x)||!Number.isFinite(p.y)){pen=false;continue;}path+=(pen?'L':'M')+x(p.x).toFixed(2)+','+y(p.y).toFixed(2)+' ';pen=true;}out+=`<path d="${path}" stroke="${s.color}" fill="none" stroke-width="3" ${s.dashed?'stroke-dasharray="6 4"':''}/>`;}
 for(const m of markers){if(!Number.isFinite(m.x)||!Number.isFinite(m.y)||m.x<xmin||m.x>xmax||m.y<ymin||m.y>ymax)continue;out+=`<circle cx="${x(m.x)}" cy="${y(m.y)}" r="6" fill="${m.color}" stroke="white" stroke-width="2"><title>${m.label}: ${graphNumber(m.x)}, ${graphNumber(m.y)}</title></circle>`;}
 out+=`<text x="${(L+W-R)/2}" y="${H-10}" text-anchor="middle">${xlabel}</text>`;
 return graphSVG(W,H,out,xlabel+' versus '+ylabel+'. '+markers.map(m=>m.label+': '+graphNumber(m.x)+', '+graphNumber(m.y)).join('; '));
}
function econRows(rows){return '<table><thead><tr><th>Measure</th><th>Current value</th></tr></thead><tbody>'+rows.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')+'</tbody></table>';}
function heatColor(value){
 if(value===null)return '#b4a3c7';if(value<0)return '#4464a7';
 const stops=[[0,[237,244,245]],[100,[19,158,145]],[200,[234,162,77]],[300,[197,75,48]]];
 const v=Math.min(300,Math.max(0,value));for(let i=1;i<stops.length;i++){if(v<=stops[i][0]){const [lo,a]=stops[i-1],[hi,b]=stops[i],t=(v-lo)/(hi-lo);return 'rgb('+a.map((n,j)=>Math.round(n+(b[j]-n)*t)).join(',')+')';}}
 return '#c54b30';
}
function heatmapView(s,r,container){
 const W=Math.max(290,container.clientWidth),H=280,L=58,R=15,T=20,B=49,cols=21,rows=11,xmax=Math.max(4,s.epsilon*1.2),cw=(W-L-R)/cols,ch=(H-T-B)/rows;
 let maps='';
 for(const [key,title] of [['existingRebound','Existing-service rebound'],['totalRebound','Total rebound, including new services']]){
  let out='';for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const epsilon=xmax*i/(cols-1),tau=100*j/(rows-1),v=ReboundModel.calculate({...s,epsilon,tau});
   const fill=!v.valid?'#c5cbd5':heatColor(v[key]);
   const label=`${title}: elasticity ${epsilon.toFixed(2)}, pass-through ${tau.toFixed(0)}%, ${!v.valid?'outside model range':v[key]===null?'rebound undefined':graphNumber(v[key])+'% rebound'}`;
   out+=`<rect class="heat-cell" data-map-label="${label}" x="${L+i*cw}" y="${T+(rows-1-j)*ch}" width="${cw+.25}" height="${ch+.25}" fill="${fill}" stroke="#ffffff55" stroke-width=".5"><title>${label}</title></rect>`;
  }
  for(let i=0;i<=4;i++){const x=L+cw/2+i*(W-L-R-cw)/4;out+=`<text x="${x}" y="${H-B+23}" text-anchor="middle">${graphNumber(xmax*i/4)}</text>`;}
  for(const tau of [0,50,100]){const y=T+ch/2+(rows-1)*(1-tau/100)*ch;out+=`<text x="${L-8}" y="${y+5}" text-anchor="end">${tau}%</text>`;}
  const cx=L+cw/2+(s.epsilon/xmax)*(cols-1)*cw,cy=T+ch/2+(rows-1)*(1-s.tau/100)*ch;
  out+=`<circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="white" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="#172b4b" stroke-width="2"><title>Current inputs: elasticity ${s.epsilon}, pass-through ${s.tau}%</title></circle><text x="${(L+W-R)/2}" y="${H-4}" text-anchor="middle">Demand elasticity (ε)</text>`;
  maps+=`<div><h4 class="heatmap-title">${title}</h4>${graphSVG(W,H,out,title+' across elasticity and pass-through; ring marks current input coordinates. Vertical axis: pass-through.')}</div>`;
 }
 return `<p class="small">Vertical axis: dollar pass-through. Ring: current input coordinates; cell colours represent sampled combinations. Hover or tap a cell for its values.</p><div class="heatmaps">${maps}</div><div class="heat-scale"></div><div class="heat-labels"><span>Below 0%</span><span>0%</span><span>100%</span><span>200%</span><span>300%+</span></div><p class="small">Blue: contraction · green: partial to full rebound · orange/red: backfire · grey: outside range · purple: rebound undefined. Darker red is capped at 300%; cell values remain uncapped.</p>`;
}
function waterfallView(r,container){
 const W=Math.max(290,container.clientWidth),H=365,L=57,R=12,T=37,B=78,top=Math.max(r.H0,r.Hfixed,r.Hexisting,r.Htotal)*1.15||1;
 const y=v=>T+(1-v/top)*(H-T-B),slot=(W-L-R)/5,bw=slot*.64;
 const bars=[['Baseline','hours',0,r.H0,r.H0,graphColors.baseline],['Initial','saving',r.H0,r.Hfixed,-r.S,graphColors.saving],['Existing','demand',r.Hfixed,r.Hexisting,r.Hexisting-r.Hfixed,graphColors.existing],['New','services',r.Hexisting,r.Htotal,r.Hnew,graphColors.total],['Final','hours',0,r.Htotal,r.Htotal,graphColors.baseline]];
 let out='<text x="'+L+'" y="18" style="font-weight:650">Paid human hours / year</text>';
 for(let i=0;i<=4;i++){const v=top*i/4;out+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e7ef"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${graphNumber(v)}</text>`;}
 bars.forEach(([a,b,start,end,value,color],i)=>{const x=L+slot*i+(slot-bw)/2,upper=Math.max(start,end),height=Math.max(1,Math.abs(y(start)-y(end)));out+=`<rect x="${x}" y="${y(upper)}" width="${bw}" height="${height}" fill="${color}" rx="3"><title>${a} ${b}: ${value>0&&i>0&&i<4?'+':''}${graphNumber(value)} hours</title></rect><text x="${x+bw/2}" y="${y(upper)-8}" text-anchor="middle" style="font-size:12px;fill:#132d3a">${value>0&&i>0&&i<4?'+':''}${graphNumber(value)}</text><text x="${x+bw/2}" y="${H-B+24}" text-anchor="middle" style="font-size:12px"><tspan x="${x+bw/2}">${a}</tspan><tspan x="${x+bw/2}" dy="17">${b}</tspan></text>`;
 if(i<4)out+=`<line x1="${x+bw}" x2="${L+slot*(i+1)+(slot-bw)/2}" y1="${y(end)}" y2="${y(end)}" stroke="#98a7b9" stroke-dasharray="3 3"/>`;
 });return graphSVG(W,H,out,`Baseline ${graphNumber(r.H0)} hours, minus ${graphNumber(r.S)} saved, plus ${graphNumber(r.Hexisting-r.Hfixed)} existing-demand hours, plus ${graphNumber(r.Hnew)} new-service hours, equals ${graphNumber(r.Htotal)} final hours.`);
}
function renderEconomicGraphs(s,r){
 const get=id=>document.getElementById(id),container=get('econ-chart');if(!container)return;
 const [title,description]=graphDescriptions[activeEconomicGraph];get('graph-title').textContent=title;get('graph-description').textContent=description;
 get('econ-legend').innerHTML='';get('map-feedback').textContent='';
 if(!r.valid){container.innerHTML='<p class="small">Economic graphs are suspended: '+r.error+'</p>';get('econ-note').textContent='No substitute price is used. Return to valid inputs to view these relationships.';get('econ-table').innerHTML='';return;}
 const c=graphColors,markers=[],rows=[['Baseline hours',graphNumber(r.H0)],['Initial hours saved',graphNumber(r.S)],['Existing-service hours',graphNumber(r.Hexisting)],['New-service hours',graphNumber(r.Hnew)],['Total hours',graphNumber(r.Htotal)]];
 let note='';
 if(activeEconomicGraph==='demand'){
  const priceMin=Math.min(s.P0,r.P1)*.65,priceMax=Math.max(s.P0,r.P1)*1.35,points=[];
  for(let i=0;i<=100;i++){const price=priceMin+(priceMax-priceMin)*i/100,q=s.Q0*Math.pow(price/s.P0,-s.epsilon);points.push({x:q,y:price});}
  container.innerHTML=lineGraph(container,[{color:c.existing,points}],{xlabel:'Existing services purchased / year',ylabel:'Price per service ($)',markers:[{x:s.Q0,y:s.P0,color:c.baseline,label:'Before AI'},{x:r.Q1,y:r.P1,color:c.total,label:'After AI'}]});
  get('econ-legend').innerHTML=graphLegend([[c.existing,'Demand curve'],[c.baseline,'Before AI'],[c.total,'After AI']]);
  note=s.epsilon===0?'At elasticity zero, purchases do not respond to price: the demand curve is vertical. Both points have the same purchase volume.':'AI changes the price and moves purchases along this demand curve; it does not shift the curve. No supply curve is estimated by this model.';
  rows.unshift(['Original price',money(s.P0)],['Post-AI price',money(r.P1)],['Original purchases',graphNumber(s.Q0)],['Post-AI purchases',graphNumber(r.Q1)]);
 }else if(activeEconomicGraph==='heatmap'){
  container.innerHTML=heatmapView(s,r,container);
  note='All inputs except elasticity and pass-through are held fixed, including new-service revenue. These are scenario combinations, not probabilities. Rebound undefined means no human hours were initially saved.';
  rows.unshift(['Current elasticity',graphNumber(s.epsilon)],['Current pass-through',graphNumber(s.tau)+'%'],['Existing rebound',r.existingRebound===null?'Undefined':graphNumber(r.existingRebound)+'%'],['Total rebound',r.totalRebound===null?'Undefined':graphNumber(r.totalRebound)+'%']);
  container.querySelectorAll('[data-map-label]').forEach(cell=>cell.addEventListener('click',()=>{get('map-feedback').textContent=cell.dataset.mapLabel;}));
 }else if(activeEconomicGraph==='waterfall'){
  container.innerHTML=waterfallView(r,container);
  note=`${graphNumber(r.H0)} baseline − ${graphNumber(r.S)} saved + (${graphNumber(r.Hexisting-r.Hfixed)}) from existing demand + ${graphNumber(r.Hnew)} from new services = ${graphNumber(r.Htotal)} human hours. A negative existing-demand contribution means further contraction, rather than hours returning.`;
  rows.splice(2,0,['Hours brought back by existing demand',graphNumber(r.Hexisting-r.Hfixed)]);
 }else if(activeEconomicGraph==='sales'){
  const xmax=Math.max(100,Math.min(1e6,(r.requiredGrowth||0)*1.25),Math.max(0,r.growth)*1.2),xmin=Math.min(0,r.growth),points=[];
  for(let i=0;i<=100;i++){const growth=xmin+(xmax-xmin)*i/100;points.push({x:growth,y:r.Hfixed*(1+growth/100)});}
  const breakEvenInRange=r.requiredGrowth!==null&&r.requiredGrowth<=xmax;
  const dots=[{x:r.growth,y:r.Hexisting,color:c.existing,label:'Modeled sales response'}];if(breakEvenInRange)dots.push({x:r.requiredGrowth,y:r.H0,color:c.total,label:'Break-even'});
  container.innerHTML=lineGraph(container,[{color:c.existing,points}],{xlabel:'Existing-service sales growth (%)',ylabel:'Existing-service human hours / year',xmin,xmax,reference:r.H0,markers:dots});
  note=r.h1===0?'Each sale uses zero focal human hours. No finite sales volume restores those hours.':`Required sales growth: ${graphNumber(r.requiredGrowth)}%. Modeled growth: ${graphNumber(r.growth)}%. New services are excluded from this view.${!breakEvenInRange?' The break-even point lies beyond the displayed range.':''}`;
  rows.unshift(['Required sales growth',r.requiredGrowth===null?'No finite volume':graphNumber(r.requiredGrowth)+'%'],['Modeled sales growth',graphNumber(r.growth)+'%']);
 }else if(activeEconomicGraph==='market'){
  const xmax=Math.max(s.P0*s.Q0*.5,s.M*1.3,(r.newRevenue||0)*1.3,1),points=[{x:0,y:r.Hexisting},{x:xmax,y:r.Hexisting+xmax*r.lambda}];
  const dots=[{x:s.M,y:r.Htotal,color:c.total,label:'Current new revenue'}];if(r.newRevenue!==null&&r.Hexisting<r.H0)dots.push({x:r.newRevenue,y:r.H0,color:c.existing,label:'Break-even revenue'});
  container.innerHTML=lineGraph(container,[{color:c.total,points},{color:c.existing,points:[{x:0,y:r.Hexisting},{x:xmax,y:r.Hexisting}],dashed:true}],{xlabel:'Annual new-service revenue ($)',ylabel:'Paid human hours / year',reference:r.H0,xmax,markers:dots});
  get('econ-legend').innerHTML=graphLegend([[c.total,'Total hours'],[c.existing,'Existing-service hours (fixed)']]);
  note=r.lambda===0?'The new-service benchmark assigns zero focal human hours per dollar, so no finite revenue adds those hours.':`New services are assumed to require ${graphNumber(r.lambda*1e6)} human hours per $1 million. The straight line depends entirely on that fixed benchmark and the assumption of no displacement.`;
  rows.unshift(['New-service benchmark (hours / $1m)',graphNumber(r.lambda*1e6)],['New revenue needed to reach baseline',r.newRevenue===null?'No finite revenue':money(r.newRevenue)]);
 }else{
  const xmax=Math.max(200,s.g*1.3),existing=[],total=[];let skipped=0;
  for(let i=0;i<=100;i++){const g=xmax*i/100,v=ReboundModel.calculate({...s,g});existing.push({x:g,y:v.valid?v.Hexisting:NaN});total.push({x:g,y:v.valid?v.Htotal:NaN});if(!v.valid)skipped++;}
  container.innerHTML=lineGraph(container,[{color:c.total,points:total},{color:c.existing,points:existing,dashed:s.M===0}],{xlabel:'Productivity gain on assisted work (%)',ylabel:'Paid human hours / year',reference:r.H0,xmax,markers:[{x:s.g,y:r.Htotal,color:c.total,label:'Current total hours'},{x:s.g,y:r.Hexisting,color:c.existing,label:'Current existing hours'}]});
  get('econ-legend').innerHTML=graphLegend([[c.existing,'Existing-service hours'],[c.total,'Total hours']]);
  note='Stronger productivity saves more time per service, but may also cut prices and generate more demand. The net result depends on the other inputs.'+(s.M===0?' With zero new-service revenue, the two lines coincide.':'')+(skipped?' Gaps omit combinations outside the model’s valid or numerical range.':'');
  rows.unshift(['Current productivity gain',graphNumber(s.g)+'%']);
 }
 get('econ-note').textContent=note;get('econ-table').innerHTML=econRows(rows);
}
document.querySelectorAll('[data-graph]').forEach(button=>button.addEventListener('click',()=>{
 activeEconomicGraph=button.dataset.graph;document.querySelectorAll('[data-graph]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderEconomicGraphs(state,ReboundModel.calculate(state));
}));
