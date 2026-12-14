const fs=require('fs'),vm=require('vm'),assert=require('assert');
for(const file of ['model','scenario-model','scenario-library'])vm.runInThisContext(fs.readFileSync(__dirname+'/dist/'+file+'.js','utf8'));
global.SM=ScenarioModel;global.escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
vm.runInThisContext(fs.readFileSync(__dirname+'/dist/detailed-audit.js','utf8'));
let count=0;function test(name,fn){fn();count++;console.log('PASS '+name);}
const memory=new Map(),storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
test('Named snapshots preserve worksheets, overrides and UI after storage reload',()=>{
 const scenario=SM.example();scenario.segments[0].time.method='tasks';scenario.segments[0].demand.method='buyers';scenario.comparison.mode='price';scenario.comparison.priceCut=.15;
 const before=SM.serialize(scenario),ui={active:1,chart:'demand',leftChart:'waterfall'},record=ScenarioLibrary.save(storage,'  Test scenario  ',scenario,ui);
 assert.equal(SM.serialize(scenario),before);assert.equal(record.name,'Test scenario');
 const expected=SM.copy(scenario);expected.name='Test scenario';scenario.segments[0].time.tasks[0].s=.99;ui.active=0;
 const restored=ScenarioLibrary.load(storage,record.id);assert.deepStrictEqual(restored.scenario,expected);assert.equal(restored.ui.active,1);
 assert.equal(SM.calculate(restored.scenario).Htotal,SM.calculate(expected).Htotal);
 restored.scenario.M=500;assert.equal(ScenarioLibrary.load(storage,record.id).scenario.M,0);
});
test('Multiple names remain loadable; invalid names and blocked storage surface errors',()=>{
 const old=ScenarioLibrary.list(storage)[0];ScenarioLibrary.save(storage,'Second',SM.example());assert.equal(ScenarioLibrary.list(storage).length,2);assert.equal(ScenarioLibrary.load(storage,old.id).name,'Test scenario');
 assert.throws(()=>ScenarioLibrary.save(storage,' ',SM.example()));assert.throws(()=>ScenarioLibrary.save(storage,'x'.repeat(101),SM.example()));
 assert.throws(()=>ScenarioLibrary.load(storage,'missing'));
 assert.throws(()=>ScenarioLibrary.save({getItem:()=>null,setItem:()=>{throw Error('quota');}},'name',SM.example()),/quota/);
});
test('Audit covers default market, funded, aggregate and new-service calculations',()=>{
 const s=SM.example();s.M=100;const r=SM.calculate(s),html=detailedAudit(s,r);
 for(const text of ['r = (1−z)','ΔC = w(h₀−h₁)−k','P₁ = P₀−τΔC','Q₁ = Q₀','H_existing = H₀ min(rD,F)','λ = h₁/P₁','H_new = Mλ','R_existing =','R_total =','Net change =','M* =','956.35249979'])assert(html.includes(text),text);
 assert(!/NaN|Infinity|unavailable/.test(html));
});
test('Audit follows task, buyer and temporary override calculations',()=>{
 const s=SM.example(),seg=s.segments[0];seg.name='<script>';seg.time.method='tasks';seg.time.tasks[0].kind='throughput';seg.demand.method='buyers';
 let html=detailedAudit(s,SM.calculate(s));for(const text of ['g/(1+g)','Σbus','Entrant contribution Lcv','ε = ln(q_ref)','&lt;script&gt;'])assert(html.includes(text),text);assert(!/NaN|Infinity|unavailable/.test(html));
 s.comparison.mode='price';html=detailedAudit(s,SM.calculate(s));assert(html.includes('P₀(1−common cut)'));
 s.comparison.mode='time';html=detailedAudit(s,SM.calculate(s));assert(html.includes('r = 1 − s*'));assert(!html.includes('Task-weighted time estimate'));
});
test('Audit distinguishes undefined rebound and missing benchmark from zero results',()=>{
 const s=SM.example();s.comparison.mode='time';s.comparison.timeSaving=0;assert(detailedAudit(s,SM.calculate(s)).includes('undefined (ΣS=0)'));
 s.segments=s.segments.filter(x=>x.type==='funded');s.M=100;const html=detailedAudit(s,SM.calculate(s));assert(html.includes('undefined (ΣS=0)'));assert(html.includes('Positive new revenue needs a valid market benchmark'));
});
console.log(count+' workspace acceptance groups passed.');
