(function(root){
'use strict';
const hoursAtMultiplier=(H0,r,multiplier)=>H0*r*multiplier;
const copy=x=>JSON.parse(JSON.stringify(x));
function check(n,name,min=0,max=Infinity,positive=false){if(!Number.isFinite(n)||n<min||n>max||(positive&&n===0))throw Error(name+' is outside its valid range.');return n;}
function timeEstimate(t){
 if(t.method==='tasks'){
  if(!t.tasks.length)throw Error('Add task rows whose weights sum to 100%.');
  let sum=0,receiving=0,saved=0;
  for(const task of t.tasks){const b=check(task.b,'Task weight',0,1),u=check(task.u,'Task AI reach',0,1);const effect=task.kind==='throughput'?check(task.g,'Task throughput gain')/(1+task.g):check(task.s,'Task time saving',0,1);sum+=b;receiving+=b*u;saved+=b*u*effect;}
  if(Math.abs(sum-1)>1e-6)throw Error('Task weights must sum to 100%; current sum '+(sum*100).toFixed(4)+'%.');
  return {r:Math.max(0,1-saved),receiving,saved};
 }
 if(t.method!=='three')throw Error('Choose a valid time estimation method.');
 const {g,a,z}=t.three;check(g,'Productivity gain');check(a,'Assisted share',0,1);check(z,'Automated share',0,1);
 const r=(1-z)*((1-a)+a/(1+g));return {r,receiving:z+(1-z)*a,saved:1-r};
}
function elasticityEstimate(d){
 if(d.method==='direct')return {epsilon:check(d.epsilon,'Elasticity')};
 if(d.method!=='buyers')throw Error('Choose a valid demand estimation method.');
 const b=d.buyers;check(b.d,'Reference discount',0,1,true);if(b.d===1)throw Error('Reference discount must be below 100%.');
 check(b.i,'Existing-buyer increase');check(b.L,'Potential entrants');check(b.c,'Entry rate',0,1);check(b.v,'Purchases per entrant');
 const existing=b.i,entrants=b.L*b.c*b.v,qref=1+existing+entrants,epsilon=Math.log(qref)/(-Math.log1p(-b.d));
 return {epsilon,qref,existing,entrants,referenceDiscount:b.d};
}
function segment(segment,comparison={mode:'scenario'}){
 try{
  let t=comparison.mode==='time'?{r:1-check(comparison.timeSaving,'Common time saving',0,1),receiving:null,saved:comparison.timeSaving}:timeEstimate(segment.time);
  let r=t.r;
  if(segment.type==='funded'){
   const H0=check(segment.H0,'Baseline funded hours',0,Infinity,true),D=check(segment.D,'Desired workload'),F=check(segment.F,'Authorized hours');
   const Hfixed=H0*r,Hexisting=Math.min(hoursAtMultiplier(H0,r,D),H0*F),S=H0-Hfixed;
   const limit=Math.abs(r*D-F)<=1e-9?'Tie: workload and authorized hours':r*D<F?'Desired workload':'Authorized human hours';
   return {valid:true,id:segment.id,type:segment.type,name:segment.name,...t,H0,Hfixed,Hexisting,S,limit,existingRebound:S>0?100*(Hexisting-Hfixed)/S:null};
  }
  if(segment.type!=='market')throw Error('Unknown demand mechanism.');
  const demand=elasticityEstimate(segment.demand),m=segment.market;
  check(m.tau,'Pass-through',0,1);
  const original={g:0,a:0,z:0,h0:m.h0,w:m.w,k:m.k,tau:m.tau*100,P0:m.P0,epsilon:demand.epsilon,Q0:m.Q0,M:0};
  const override={r};if(comparison.mode==='price')override.price=m.P0*(1-check(comparison.priceCut,'Common price cut',0,1));
  const result=ReboundModel.calculate(original,override);
  return {...result,...t,epsilon:demand.epsilon,demand,id:segment.id,type:segment.type,name:segment.name};
 }catch(e){return {valid:false,id:segment.id,type:segment.type,name:segment.name,error:e.message};}
}
function calculate(s){
 const rows=(s.segments||[]).map(x=>segment(x,s.comparison));
 const errors=rows.filter(x=>!x.valid).map(x=>(x.name||'Unnamed segment')+': '+x.error);
 if(!rows.length)errors.push('Add at least one work segment.');
 if(new Set((s.segments||[]).map(x=>x.id)).size!==rows.length)errors.push('Each segment must have a unique ID.');
 try{check(s.M,'New-service revenue');if(!['scenario','price','time'].includes(s.comparison.mode))throw Error('Select a valid comparison mode.');}catch(e){errors.push(e.message);}
 if(errors.length)return {valid:false,totalValid:false,rows,errors};
 const H0=rows.reduce((a,x)=>a+x.H0,0),Hfixed=rows.reduce((a,x)=>a+x.Hfixed,0),S=H0-Hfixed,Hexisting=rows.reduce((a,x)=>a+x.Hexisting,0);
 const benchmark=rows.find(x=>x.id===s.benchmarkId&&x.type==='market'&&x.valid),lambda=benchmark?benchmark.lambda:null;
 const totalValid=s.M===0||lambda!==null,Hnew=totalValid?(s.M===0?0:s.M*lambda):null,Htotal=totalValid?Hexisting+Hnew:null;
 const result={valid:true,totalValid,rows:rows.map(x=>({...x,weight:x.H0/H0,contribution:(x.Hexisting-x.H0)/H0})),H0,Hfixed,S,Hexisting,Hnew,Htotal,lambda,benchmarkName:benchmark?.name||null,existingRebound:S>0?100*(Hexisting-Hfixed)/S:null,totalRebound:totalValid&&S>0?100*(Htotal-Hfixed)/S:null,existingNet:Hexisting/H0-1,net:totalValid?Htotal/H0-1:null,marketCoverage:rows.filter(x=>x.type==='market').reduce((a,x)=>a+x.H0,0)/H0,newRevenue:lambda>0?Math.max(0,(H0-Hexisting)/lambda):null,errors:totalValid?[]:['Combined result needs a valid comparable market segment for new-service revenue.']};
 if(Object.values(result).some(v=>typeof v==='number'&&!Number.isFinite(v)))return {valid:false,totalValid:false,rows,errors:['Scenario exceeds the finite numerical range.']};
 return result;
}
function newSegment(type,id){return {id,name:type==='market'?'Externally purchased work':'Internally funded work',type,time:{method:'three',three:{g:.25,a:1,z:0},tasks:[{name:'Affected task',b:.4,u:.5,kind:'saved',s:.25,g:.25},{name:'Other work',b:.6,u:0,kind:'saved',s:0,g:0}]},market:{h0:1,w:100,k:0,tau:1,P0:100,Q0:1000},demand:{method:'direct',epsilon:.8,buyers:{d:.1,i:.05,L:.5,c:.1,v:1}},H0:1000,D:1.25,F:1};}
function example(){return {version:3,name:'Illustrative occupation scenario',coverage:'selected',segments:[newSegment('market','market-1'),newSegment('funded','funded-1')],M:0,benchmarkId:'market-1',comparison:{mode:'scenario',priceCut:.1,timeSaving:.2}};}
function migrate(old){
 if(old.version===3&&Array.isArray(old.segments))return copy(old);
 const x=old.inputs||old;const s=example();s.segments=[newSegment('market','legacy-market')];const seg=s.segments[0];
 for(const key of ['g','a','z'])seg.time.three[key]=(x[key]??ReboundModel.defaults[key])/100;
 for(const key of ['h0','w','k','P0','Q0'])seg.market[key]=x[key]??ReboundModel.defaults[key];seg.market.tau=(x.tau??100)/100;seg.demand.epsilon=x.epsilon??.8;s.M=x.M??0;s.benchmarkId=seg.id;return s;
}
function serialize(s){return JSON.stringify({version:3,...copy(s)});}
function deserialize(text){const s=migrate(JSON.parse(text));if(!Array.isArray(s.segments)||!s.comparison||s.segments.some(x=>!x||typeof x.id!=='string'||!x.time?.three||!Array.isArray(x.time.tasks)||!x.market||!x.demand?.buyers))throw Error('Invalid scenario format: segment worksheets or required fields are missing.');return s;}
function elasticityThreshold(s,id){
 const base=calculate(s);if(!base.valid||!base.totalValid)return {status:'invalid',message:'A valid combined result is required.'};
 const row=base.rows.find(x=>x.id===id&&x.type==='market'),seg=s.segments.find(x=>x.id===id);
 if(!row)return {status:'invalid',message:'Select a valid market segment.'};
 if(Math.abs(row.P1/seg.market.P0-1)<1e-12)return {status:'unchanged',message:'The effective external price is unchanged. Greater price responsiveness cannot generate extra purchases at that price.'};
 const required=base.H0-(base.Hexisting-row.Hexisting)-base.Hnew,scale=row.Hfixed;
 if(scale===0||required<=0)return {status:'no-finite',message:required<=0?'Other work and new services already reach baseline.':'Zero lawyer hours per service: no finite purchase volume restores those hours.'};
 const epsilon=Math.log(required/scale)/(-Math.log(row.P1/seg.market.P0));
 if(!Number.isFinite(epsilon)||epsilon<0)return {status:'no-finite',message:row.P1>seg.market.P0?'No nonnegative elasticity closes this gap; a higher elasticity at a higher price contracts purchases.':'No nonnegative elasticity reaches this threshold under the fixed assumptions.'};
 const target=copy(s);target.segments.find(x=>x.id===id).demand.method='direct';target.segments.find(x=>x.id===id).demand.epsilon=epsilon;
 return {status:'solved',epsilon,current:row.epsilon,quantityAtTenPercent:Math.pow(.9,-epsilon)-1,priceDirection:row.P1<seg.market.P0?'decrease':'increase',already:base.Htotal>=base.H0,scenario:target,result:calculate(target)};
}
function revenueThreshold(s){const base=calculate(s);if(!base.valid)return {status:'invalid'};if(base.Hexisting>=base.H0)return {status:base.Hexisting>base.H0?'already-above':'at-baseline',required:0,additional:0};if(!(base.lambda>0))return {status:'no-finite'};const required=Math.max(0,(base.H0-base.Hexisting)/base.lambda),target=copy(s);target.M=required;return {status:'solved',required,additional:Math.max(0,required-s.M),already:base.totalValid&&base.Htotal>=base.H0,scenario:target,result:calculate(target)};}
root.ScenarioModel={elasticityThreshold,revenueThreshold,hoursAtMultiplier,calculate,segment,timeEstimate,elasticityEstimate,newSegment,example,migrate,serialize,deserialize,copy};
})(globalThis);
