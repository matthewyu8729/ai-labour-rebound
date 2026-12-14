'use strict';
function drawScenarioCharts(s,r,active,view){
 const box=document.getElementById('econ-chart'),note=document.getElementById('chart-note'),title=document.getElementById('chart-title');
 const charts = {
  waterfall: ['Waterfall', 'Occupational Hours Waterfall'],
  demand: ['Demand Curve', 'Selected Market: Demand Curve'],
  heatmap: ['Rebound Map', 'Occupational Rebound: Selected Market Assumptions'],
  sales: ['Sales Growth And Human Hours', 'Selected Market: Sales Growth And Human Hours'],
  market: ['New-Service Revenue', 'New-Service Revenue And Occupational Hours'],
  time: ['Common Time Saving', 'Common Time Saving And Occupational Hours']
 };
 document.getElementById('chart-tabs').innerHTML = Object.entries(charts).map(([key, [label]]) =>
  `<button data-view="${key}" aria-pressed="${key === view}">${label}</button>`
 ).join('');
 title.textContent = charts[view][1];
 if(!r.valid){box.innerHTML='<p>Graphs suspended until segment inputs are valid.</p>';note.textContent=r.errors.join(' ');return;}
 const seg=s.segments[active],row=r.rows[active],clone=()=>SM.copy(s),evaluate=change=>{const v=clone();change(v);return SM.calculate(v);};
 if(['demand','heatmap','sales'].includes(view)&&seg?.type!=='market'){box.innerHTML='<p>Select a market-priced segment to explore this view. Funded work uses workload and authorized hours rather than external prices.</p>';note.textContent='The waterfall, new-service and time-saving views aggregate all work segments.';return;}
 if(view==='waterfall'){
  if(!r.totalValid){box.innerHTML='<p>A combined waterfall needs a valid new-service benchmark. Existing-work totals remain available above.</p>';note.textContent=r.errors.join(' ');return;}
  box.innerHTML=waterfallView(r,box);note.textContent=`${format(r.H0)} baseline − ${format(r.S)} saved + (${format(r.Hexisting-r.Hfixed)}) from existing work + ${format(r.Hnew)} new-service hours = ${format(r.Htotal)} hours. The existing-work response includes price-induced demand and funded-workload responses; see the segment table to distinguish them.`;
 }else if(view==='demand'){
  const min=Math.min(seg.market.P0,row.P1)*.65,max=Math.max(seg.market.P0,row.P1)*1.35,points=[];for(let i=0;i<=80;i++){const p=min+(max-min)*i/80;points.push({x:ReboundModel.purchases(seg.market.Q0,p,seg.market.P0,row.epsilon),y:p});}
  box.innerHTML=lineGraph(box,[{color:'#0b7264',points}],{xlabel:'Segment purchases / year',ylabel:'Buyer price ($)',markers:[{x:seg.market.Q0,y:seg.market.P0,color:'#33488c',label:'Baseline'},{x:row.Q1,y:row.P1,color:'#c54b30',label:'Effective AI scenario'}]});note.textContent=seg.name+': ε = '+format(row.epsilon)+'. This is a movement along the demand curve. The two dots are baseline and modeled price/purchases. No supply curve is estimated; different segment purchase units are never added.';
 }else if(view==='sales'){
  const need=row.requiredGrowth,xmax=Math.max(100,Math.min(100000,(need||0)*1.2),row.growth*1.2),xmin=Math.min(0,row.growth),points=[];for(let i=0;i<=60;i++){const x=xmin+(xmax-xmin)*i/60;points.push({x,y:SM.hoursAtMultiplier(row.H0,row.r,1+x/100)});}
  box.innerHTML=lineGraph(box,[{color:'#0b7264',points}],{xlabel:'Segment sales growth (%)',ylabel:'Segment human hours',reference:row.H0,xmin,xmax,markers:[{x:row.growth,y:row.Hexisting,color:'#c54b30',label:'Modeled response'}]});note.textContent=seg.name+': required sales growth '+(need===null?'has no finite value when human hours per unit are zero':format(need)+'%')+'. Modeled growth: '+format(row.growth)+'%. Only existing work in this segment is shown.';
 }else if(view==='market'){
  if(!r.totalValid||r.lambda===null){box.innerHTML='<p>Select a valid market benchmark to plot new-service revenue.</p>';note.textContent='Existing-work results remain available above.';return;}
  const xmax=Math.max(1,s.M*1.3,(r.newRevenue||0)*1.3,r.H0/Math.max(r.lambda,1e-9)*.5),points=[];for(let i=0;i<=60;i++){const M=xmax*i/60,v=evaluate(x=>{x.M=M;});points.push({x:M,y:v.totalValid?v.Htotal:NaN});}
  box.innerHTML=lineGraph(box,[{color:'#c54b30',points}],{xlabel:'Annual new-service revenue ($)',ylabel:'Occupational human hours',reference:r.H0,xmax,markers:[{x:s.M,y:r.Htotal,color:'#33488c',label:'Current revenue'}]});note.textContent='New revenue is counted once at '+format(r.lambda*1e6)+' focal human hours per $1 million. The straight line assumes this intensity stays fixed and new services displace no existing activity.';
 }else if(view==='time'){
  const existing=[],total=[];for(let i=0;i<=60;i++){const t=.95*i/60,v=evaluate(x=>{x.comparison.mode='time';x.comparison.timeSaving=t;});existing.push({x:t*100,y:v.valid?v.Hexisting:NaN});total.push({x:t*100,y:v.valid&&v.totalValid?v.Htotal:NaN});}
  box.innerHTML=lineGraph(box,[{color:'#c54b30',points:total},{color:'#0b7264',points:existing,dashed:true}],{xlabel:'Common initial time saving (%)',ylabel:'Occupational human hours',reference:r.H0,xmax:95});note.textContent='Temporary common-time overrides are swept for every segment; stored worksheets remain unchanged. Green dashed: existing work; coral: including new services. Costs, prices and demand recalculate downstream. Invalid combinations appear as gaps.';
 }else{
  const W=Math.max(290,box.clientWidth),L=55,T=25,H=265,cols=17,rows=11,xmax=Math.max(4,row.epsilon*1.2),cw=(W-L-15)/cols,ch=17;
  let html='';for(const [key,name] of [['existingRebound','Existing-Work Rebound'],['totalRebound','Total Rebound']]){let svg='';for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const e=xmax*i/(cols-1),tau=j/10,v=evaluate(x=>{x.segments[active].demand.method='direct';x.segments[active].demand.epsilon=e;x.segments[active].market.tau=tau;});const value=key==='totalRebound'&&!v.totalValid?null:v[key];const label=`${name}: ε ${format(e)}, pass-through ${format(tau*100)}%, ${v.valid&&value!==null?format(value)+'%':'unavailable'}`;svg+=`<rect x="${L+i*cw}" y="${T+(10-j)*ch}" width="${cw}" height="${ch}" fill="${v.valid?heatColor(value):'#c5cbd5'}"><title>${label}</title></rect>`;}for(const tau of [0,50,100])svg+=`<text x="${L-7}" y="${T+9+(1-tau/100)*10*ch}" text-anchor="end">${tau}%</text>`;for(let i=0;i<=4;i++)svg+=`<text x="${L+cw/2+(cols-1)*cw*i/4}" y="${H-37}" text-anchor="middle">${format(xmax*i/4)}</text>`;svg+=`<text x="${W/2}" y="${H-8}" text-anchor="middle">Demand elasticity (ε)</text>`;html+=`<h4>${name}</h4>`+graphSVG(W,H,svg,name+' across selected market elasticity and pass-through.');}box.innerHTML=html+'<div class="heat-scale"></div><p class="small">Blue: below 0% · pale: 0% · teal: 100% · orange: 200% · red: 300%+ · grey: invalid · purple: undefined/unavailable. Hover cells for uncapped values.</p>';
  note.textContent='Varying '+seg.name+' only; all other segment assumptions stay fixed. Vertical axis: pass-through. These maps report aggregate rebound, not probabilities. Comparison overrides still apply: in same-price mode, varying pass-through does not change the imposed price.';
 }
}
