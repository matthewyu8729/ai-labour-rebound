'use strict';
const {calculate,classify,defaults}=ReboundModel;
const specs=[
 ['g','Productivity gain on assisted work','g','%',0,200,1,'Comparable-quality output per paid hour. Include review and correction. A 25% gain makes assisted work take 80% of its former time.'],
 ['a','Remaining work assisted by AI','a','%',0,100,1,'Share of human hours left after fully automated work is set aside. Weight by hours, not number of tasks.'],
 ['z','Baseline work fully automated','z','%',0,100,1,'Share of original focal human hours now requiring zero focal human time. Work with human review belongs elsewhere.'],
 ['h0','Baseline human hours per service','h₀','hours',0.01,20,0.01,'Paid focal human hours for one completed service unit without the additional AI adoption.'],
 ['w','Employer cost per human hour','w','$/hour',0,300,1,'Provider’s hourly labour cost, including relevant benefits and payroll costs. Held constant.'],
 ['k','Added AI cost per existing service','k','$/unit',0,100,0.1,'Added AI operating costs per completed unit, averaged across all units. Do not count human review twice.'],
 ['tau','Dollar cost pass-through','τ','%',0,100,1,'Share of the net dollar cost saving passed to buyers. At 50%, a $10 saving cuts price by $5. Cost increases work the same way.'],
 ['P0','Baseline price per existing service','P₀','$/unit',0.01,500,0.01,'Buyer’s original price for exactly the same service unit used for baseline hours and added AI cost.'],
 ['epsilon','Existing-service demand elasticity','ε','',0,5,0.05,'Market-level price sensitivity. At 2, a small 1% price fall produces about 2% more purchases, all else equal.'],
 ['Q0','Baseline annual service volume','Q₀','units/year',1,100000,1,'Annual purchases without additional AI. Sets the scale for hours and comparison with new-market revenue.'],
 ['M','Annual revenue from entirely new services','M','$/year',0,1000000,1000,'Additional sales from genuinely new AI-enabled uses. Exclude extra existing-service purchases. Assumes no displacement. Default: $0.']
];
let state={...defaults};
const params=new URLSearchParams(location.search);
for(const key of Object.keys(defaults)){if(params.has(key)) state[key]=Number(params.get(key));}
const el=id=>document.getElementById(id);
const fmt=(n,d=1)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:d}).format(n);
const money=n=>'$'+fmt(n,2);
const signed=n=>(n>0?'+':'')+fmt(n,2)+'%';
const hours=n=>fmt(n,2)+' hours';
const num=n=>fmt(n,4);
const svg=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><style>text{font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;fill:#526773;font-size:14px}</style>${body}</svg>`;
const groups=[['Human time',0,4],['Costs, prices and demand',4,9],['Market size',9,11]];
el('inputs').innerHTML=groups.map(([name,start,end])=>`<fieldset class="input-group"><legend>${name}</legend><div>${specs.slice(start,end).map(([key,label,symbol,unit,min,max,step,def],i)=>`<div class="control"><div class="control-title"><span class="number">${start+i+1}</span><label for="n-${key}">${label}<span class="symbol">${symbol}</span></label></div><div class="edit"><input id="s-${key}" type="range" min="${min}" max="${max}" step="${step}" aria-label="${label}" aria-describedby="d-${key}"><div class="numeric"><input id="n-${key}" type="number" min="${['h0','P0','Q0'].includes(key)?0: min}" ${['a','z','tau'].includes(key)?'max="100"':''} step="any" aria-describedby="d-${key}"><span class="unit">${unit}</span></div></div><p id="d-${key}" class="definition">${def}</p>${helpMarkup(key)}</div>`).join('')}</div></fieldset>`).join('');
function syncInputs(){for(const [key,,,,min,max] of specs){el('n-'+key).value=state[key]; const range=el('s-'+key);range.max=Math.max(max,state[key]||0);range.min=Math.min(min,state[key]||0);range.value=state[key];}}
for(const [key] of specs){
 el('s-'+key).addEventListener('input',e=>{state[key]=Number(e.target.value);el('n-'+key).value=state[key];update();});
 el('n-'+key).addEventListener('input',e=>{state[key]=e.target.value===''?NaN:Number(e.target.value);const range=el('s-'+key); if(Number.isFinite(state[key])){if(state[key]>Number(range.max))range.max=state[key];range.value=state[key];}update();});
}
el('inputs').addEventListener('submit',e=>e.preventDefault());
function metric(prefix,value,valid){
 const c=classify(value);
 el(prefix+'-value').textContent=!valid?'—':value===null?'Undefined':fmt(value,2)+'%';
 el(prefix+'-value').classList.toggle('neutral-text',valid&&value===null);
 el(prefix+'-badge').textContent=valid?c.label:'Results suspended';el(prefix+'-badge').className='badge '+(valid?c.tone:'neutral');
 el(prefix+'-detail').textContent=valid?c.description:'Change the inputs to return to the model’s valid range.';
}
function hoursChart(r){
 if(!Number.isFinite(r.H0)){el('hours-chart').innerHTML='<p class="small">Enter valid inputs to compare hours.</p>';return;}
 const data=[['Without additional AI',r.H0,'#24495e'],['AI at original output',r.Hfixed,'#9bb7b2'],['AI + existing demand',r.valid?r.Hexisting:null,'#0b7264'],['AI + new services',r.valid?r.Htotal:null,'#c54b30']];
 const W=Math.max(300,el('hours-chart').clientWidth),compact=W<650;
 const max=Math.max(...data.map(d=>d[1]||0))*1.08,left=compact?0:230,width=compact?W-110:W-330,baseline=left+width*r.H0/max;
 let out=`<line x1="${baseline}" y1="24" x2="${baseline}" y2="${compact?320:260}" stroke="#7c8990" stroke-dasharray="4 4"/><text x="${baseline}" y="15" text-anchor="end" style="font-size:12px">Baseline</text>`;
 data.forEach(([label,value,color],i)=>{const y=43+i*(compact?73:57),barY=compact?y+24:y;out+=`<text x="0" y="${y+16}">${label}</text><rect x="${left}" y="${barY}" width="${width}" height="24" rx="4" fill="#eef3f5"/>${value!==null?`<rect class="bar-fill" x="${left}" y="${barY}" width="${width*value/max}" height="24" rx="4" fill="${color}"/>`:''}<text x="${W-2}" y="${barY+17}" text-anchor="end" style="fill:#132d3a;font-weight:650">${value===null?'—':fmt(value,1)}</text>`;});
 el('hours-chart').innerHTML=svg(W,compact?330:267,out,data.map(([l,v])=>l+': '+(v===null?'suspended':hours(v))).join('; '));
}
function elasticityChart(r){
 if(!r.valid||r.S===0){el('elasticity-chart').innerHTML='<p class="small">'+(r.S===0?'Rebound undefined: no initial human hours were saved. Hour totals remain available above.':'The chart is suspended until the inputs are valid.')+'</p>';el('chart-note').textContent='';return;}
 const xmax=Math.max(4,state.epsilon*1.3),points=[];
 for(let i=0;i<=100;i++){const e=xmax*i/100,v=calculate({...state,epsilon:e});if(v.valid)points.push({e,a:v.existingRebound,b:v.totalRebound});}
 if(!points.length){el('elasticity-chart').innerHTML='<p class="small">Chart exceeds the numerical range.</p>';return;}
 let ymin=Math.min(0,...points.flatMap(p=>[p.a,p.b])),ymax=Math.max(130,...points.flatMap(p=>[p.a,p.b]));
 const pad=(ymax-ymin)*.08;ymin-=pad;ymax+=pad;
 const W=Math.max(300,el('elasticity-chart').clientWidth),H=310,L=70,R=18,T=20,B=54,x=e=>L+e/xmax*(W-L-R),y=v=>T+(ymax-v)/(ymax-ymin)*(H-T-B);
 let out='';for(let i=0;i<=4;i++){const v=ymin+(ymax-ymin)*i/4;out+=`<line x1="${L}" y1="${y(v)}" x2="${W-R}" y2="${y(v)}" stroke="#e4ebef"/><text x="${L-10}" y="${y(v)+5}" text-anchor="end">${Math.abs(v)>100000?fmt(v,0):fmt(v,1)}%</text>`;}
 for(let i=0;i<=4;i++){const e=xmax*i/4;out+=`<text x="${x(e)}" y="${H-29}" text-anchor="middle">${fmt(e,2)}</text>`;}
 out+=`<line x1="${L}" y1="${y(100)}" x2="${W-R}" y2="${y(100)}" stroke="#7c8990" stroke-dasharray="5 5"/><text x="${W-R}" y="${y(100)-7}" text-anchor="end" style="font-size:12px">100% full rebound</text><line x1="${x(state.epsilon)}" y1="${T}" x2="${x(state.epsilon)}" y2="${H-B}" stroke="#bacbd3" stroke-dasharray="3 5"/>`;
 const path=key=>points.map((p,i)=>(i?'L':'M')+x(p.e).toFixed(2)+','+y(p[key]).toFixed(2)).join(' ');
 out+=`<path d="${path('b')}" fill="none" stroke="#c54b30" stroke-width="3.5"/><path d="${path('a')}" fill="none" stroke="#0b7264" stroke-width="2.5" ${state.M===0?'stroke-dasharray="6 4"':''}/><circle cx="${x(state.epsilon)}" cy="${y(r.totalRebound)}" r="6" fill="#c54b30" stroke="white" stroke-width="2"/><circle cx="${x(state.epsilon)}" cy="${y(r.existingRebound)}" r="3" fill="#0b7264"/><text x="${(L+W-R)/2}" y="${H-4}" text-anchor="middle">Demand elasticity (ε)</text>`;
 el('elasticity-chart').innerHTML=svg(W,H,out,`Rebound as demand elasticity ranges from zero to ${fmt(xmax,2)}. Current existing rebound ${fmt(r.existingRebound,2)} percent; total ${fmt(r.totalRebound,2)} percent. Full rebound is 100 percent.`);
 el('chart-note').textContent=state.M===0?'New-service revenue is $0, so the two lines coincide. All other inputs are held constant as elasticity changes.':'The gap between the lines comes entirely from assumed new-service revenue. All other inputs, including that revenue, are held constant as elasticity changes.';
}
function walkthrough(r){
 if(!r.valid){el('walkthrough').innerHTML='<p class="small">The complete walkthrough is available when all inputs are valid. '+r.error+'</p>';return;}
 const rows=[
 ['1. Work left per service','Fully automated, assisted and unassisted hours never overlap.',`r = (1 − z)[(1 − a) + a/(1 + g)]<br>= (1 − ${num(state.z/100)})[(1 − ${num(state.a/100)}) + ${num(state.a/100)}/(1 + ${num(state.g/100)})] = ${num(r.r)}<br>h₁ = h₀r = ${num(state.h0)} × ${num(r.r)} = ${num(r.h1)} hours`],
 ['2. From labour savings to buyer prices','Positive ΔC means a saving after paying for AI. Pass-through acts on dollars, not on percentage price changes.',`ΔC = w(h₀ − h₁) − k = ${num(state.w)}(${num(state.h0)} − ${num(r.h1)}) − ${num(state.k)} = ${money(r.saving)}<br>P₁ = P₀ − τΔC = ${num(state.P0)} − ${num(state.tau/100)} × ${num(r.saving)} = ${money(r.P1)}`],
 ['3. Purchases and existing-service hours','Every existing-service unit, including additional purchases, uses the same post-AI human hours.',`Q₁ = Q₀(P₁/P₀)<sup>−ε</sup> = ${num(state.Q0)}(${num(r.P1)}/${num(state.P0)})<sup>−${num(state.epsilon)}</sup> = ${num(r.Q1)} units<br>H₀ = h₀Q₀ = ${num(r.H0)} hours<br>H_fixed = h₁Q₀ = ${num(r.Hfixed)} hours<br>S = H₀ − H_fixed = ${num(r.S)} hours saved<br>H_existing = h₁Q₁ = ${num(r.Hexisting)} hours`],
 ['4. Additional hours from new services','The same post-AI human hours per dollar are assumed for the new category. Revenue is additional, with no displacement.',`λ = h₁/P₁ = ${num(r.h1)}/${num(r.P1)} = ${num(r.lambda)} hours/$<br>H_new = Mλ = ${num(state.M)} × ${num(r.lambda)} = ${num(r.Hnew)} hours<br>H_total = H_existing + H_new = ${num(r.Hexisting)} + ${num(r.Hnew)} = ${num(r.Htotal)} hours`],
 ['5. How much of the saved time comes back?','100% restores baseline hours. Above 100% is backfire. Net hours change has a different denominator: baseline hours.',r.S>0?`Existing rebound = 100(H_existing − H_fixed)/S = ${num(r.existingRebound)}%<br>Total rebound = 100(H_total − H_fixed)/S = ${num(r.totalRebound)}%<br>Net hours change = 100(H_total/H₀ − 1) = ${signed(r.net)}`:`Rebound undefined: S = 0 (no initially saved human hours).<br>Net hours change = 100(H_total/H₀ − 1) = ${signed(r.net)}`],
 ['6. Break-even quantities','These thresholds restore baseline hours; strictly higher sales or revenue produce more hours than baseline, when focal human hours per unit remain positive.',r.h1>0?`Required sales growth = 100(h₀/h₁ − 1) = ${fmt(r.requiredGrowth,2)}%<br>M* = max[0, (H₀ − H_existing)/λ] = ${money(r.newRevenue)} per year`:'h₁ = 0 and λ = 0: no finite volume or revenue restores focal human hours under this benchmark.']
 ];
 el('walkthrough').innerHTML=rows.map(([title,description,formula])=>`<div class="equation"><h3>${title}</h3><p>${description}</p><div class="formula">${formula}</div></div>`).join('');
}
function update(){
 const r=calculate(state);el('verdict').classList.toggle('warning',!r.valid);
 metric('existing',r.existingRebound??null,r.valid);metric('total',r.totalRebound??null,r.valid);
 el('elasticity-now').textContent=Number.isFinite(state.epsilon)?'Current ε = '+fmt(state.epsilon,2):'Check elasticity';
 if(!r.valid){el('headline').textContent='This combination is outside the model’s range.';el('story').textContent=r.error;el('net-pill').textContent='Results suspended';for(const id of ['returned','net','required-growth','required-market'])el(id).textContent='—';el('saved').textContent=Number.isFinite(r.S)?hours(r.S):'—';for(const id of ['growth-detail','market-detail','benchmark','cost-note'])el(id).textContent='';}
 else{
  const ec=classify(r.existingRebound),tc=classify(r.totalRebound);
  el('net-pill').textContent=signed(r.net)+' total hours';
  if(r.S===0){el('headline').textContent='No initial time saving, so rebound is undefined.';el('story').textContent=`Total human labour demand is ${hours(r.Htotal)}, compared with ${hours(r.H0)} without additional AI. New services add ${hours(r.Hnew)}. Any hours they add do not represent a productivity rebound.`;}
  else{
   el('headline').textContent=ec.label==='Backfire'?'Existing-service demand alone creates more human work.':tc.label==='Backfire'?'More human work—but it depends on new services.':tc.label==='Full rebound'?'Additional demand restores all the saved human hours.':'Additional demand does not restore all the saved hours.';
   const returned=r.Htotal-r.Hfixed;
   el('story').textContent=`AI saves ${hours(r.S)} at the original output. ${returned>=0?'Additional demand and new uses bring back '+hours(returned):'Demand contraction removes a further '+hours(-returned)}, leaving total human labour demand ${Math.abs(r.net)<1e-9?'at baseline':fmt(Math.abs(r.net),2)+'% '+(r.net>0?'above':'below')+' baseline'}. Existing services account for ${hours(r.Hexisting)}; new services add ${hours(r.Hnew)}.`;
  }
  el('saved').textContent=hours(r.S);el('returned').textContent=hours(r.Htotal-r.Hfixed);el('net').textContent=signed(r.net);
  if(r.h1===0){el('required-growth').textContent='No finite sales volume';el('growth-detail').textContent='Each unit requires zero focal human hours. More purchases cannot restore those hours.';el('required-market').textContent='No finite revenue';el('market-detail').textContent='The new-service benchmark also assigns zero focal human hours.';}
  else{
   el('required-growth').textContent='+'+fmt(r.requiredGrowth,2)+'% sales to break even';el('growth-detail').textContent=`Modeled sales change: ${signed(r.growth)} (${fmt(r.Q1,2)} units versus ${fmt(state.Q0,2)}). ${r.S>0?"Above the required growth, existing services alone backfire.":"Higher sales add hours, but with no initial saving this is not a productivity rebound."}`;
   el('required-market').textContent=r.existingNet>1e-7?'Already above baseline':Math.abs(r.existingNet)<=1e-7?'Already at baseline':money(r.newRevenue)+' / year';
   el('market-detail').textContent=r.existingNet>1e-7?'Existing-service demand alone exceeds baseline human hours. No new-service revenue is needed.':Math.abs(r.existingNet)<=1e-7?'Existing services restore baseline hours. Any positive new-service revenue adds further hours.':`Assumed new revenue: ${money(state.M)} per year. At ${money(r.newRevenue)}, total hours equal baseline; above it, total hours exceed baseline.`;
  }
  el('benchmark').textContent=`New-service assumption: ${fmt(r.lambda*1e6,2)} paid human hours per $1 million of revenue—the same focal human hours per dollar as the post-AI existing service. A market-size estimate alone cannot establish its labour intensity.`;
  el('cost-note').textContent=state.w*state.h0>state.P0?'In this scenario, baseline focal labour cost exceeds the buyer price. This can represent a loss-making or subsidised service; check that it is intentional.':'';
 }
 hoursChart(r);elasticityChart(r);walkthrough(r);renderEconomicGraphs(state,r);
}
el('reset').onclick=()=>{state={...defaults};syncInputs();update();el('action-status').textContent='Illustrative inputs restored.';};
el('share').onclick=async()=>{if(!calculate(state).valid){el('action-status').textContent='Use valid inputs before sharing a scenario.';return;}const u=new URL(location.href);u.search=new URLSearchParams(state).toString();try{await navigator.clipboard.writeText(u.href);el('action-status').textContent='Scenario link copied.';}catch{el('action-status').textContent='Copy the scenario URL from your address bar.';history.replaceState(null,'',u.href);}};
el('export').onclick=()=>{const result=calculate(state);if(!result.valid){el('action-status').textContent='Use valid inputs before exporting a scenario.';return;}const payload={model:'Human Labour Rebound v2',exportedAt:new Date().toISOString(),inputs:state,units:'g, a, z and tau in percent; costs in a single scenario currency; volume and revenue annual',assumptions:['One market, service unit, focal labour, geography and period.','Fixed employer hourly cost and other unit costs; comparable quality.','New revenue is additional with no displacement, using existing post-AI human hours per dollar.','Hours required, not job counts or a forecast.'],results:result};const link=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));link.href=url;link.download='human-labour-rebound-scenario.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);el('action-status').textContent='Scenario and calculations exported.';};
const fixture={...defaults,epsilon:0,g:25,a:100,z:0,h0:1,w:100,k:0,tau:100,P0:100,Q0:1000,M:0};
const fixtures=[
 ['No price response',{epsilon:0,M:0},'800 hours; 0% rebound; −20% net',r=>Math.abs(r.Htotal-800)<1e-7&&Math.abs(r.totalRebound)<1e-7&&Math.abs(r.net+20)<1e-7],
 ['Unit elasticity',{epsilon:1,M:0},'1,250 units; 1,000 hours; 100% rebound',r=>Math.abs(r.Q1-1250)<1e-7&&Math.abs(r.Htotal-1000)<1e-7&&Math.abs(r.totalRebound-100)<1e-7],
 ['Elasticity of two',{epsilon:2,M:0},'1,562.5 units; 1,250 hours; 225% rebound; +25% net',r=>Math.abs(r.Q1-1562.5)<1e-7&&Math.abs(r.Htotal-1250)<1e-7&&Math.abs(r.totalRebound-225)<1e-7&&Math.abs(r.net-25)<1e-7],
 ['New-market break-even',{epsilon:0,M:20000},'800 existing + 200 new hours; 0% existing / 100% total',r=>Math.abs(r.Hexisting-800)<1e-7&&Math.abs(r.Hnew-200)<1e-7&&Math.abs(r.existingRebound)<1e-7&&Math.abs(r.totalRebound-100)<1e-7],
 ['No initial savings',{g:0,z:0,epsilon:0,M:0},'1,000 hours; rebound undefined',r=>r.S===0&&r.totalRebound===null&&r.Htotal===1000]
];
let passes=0;el('fixture-table').innerHTML=fixtures.map(([title,changes,expected,test],i)=>{const ok=test(calculate({...fixture,...changes}));if(ok)passes++;return `<tr><td>${title}</td><td>${expected}</td><td>${ok?'Pass':'Fail'}</td><td><button type="button" data-fixture="${i}" aria-label="Load ${title} fixture">Load</button></td></tr>`;}).join('');
el('test-status').textContent=` · ${passes}/${fixtures.length} passed`;
document.querySelectorAll('[data-fixture]').forEach(b=>b.onclick=()=>{state={...fixture,...fixtures[Number(b.dataset.fixture)][1]};syncInputs();update();el('action-status').textContent='Loaded check: '+fixtures[Number(b.dataset.fixture)][0];el('verdict').scrollIntoView({behavior:'smooth',block:'start'});});
syncInputs();update();

let resizeTimer; window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(update,100);});
