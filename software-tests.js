const fs=require('fs'),assert=require('assert');for(const f of ['model','scenario-model','software-data','software-model'])require('./dist/'+f+'.js');
const D=SoftwareData,S=ScenarioModel,near=(a,b)=>assert(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),a+' != '+b);
for(const [key,row] of [['central','Reference'],['low','No extra funded work'],['high','Expanded backlogs and funding']]){const r=S.calculate(SoftwareModel.preset(key)),expected=D.checks.find(x=>x['Test / comparison']===row);assert(r.valid&&r.totalValid);near(r.totalRebound,expected.Rebound*100);near(r.Htotal,expected['Total paid hours']);near(r.net,expected['Net change']);console.log(key,r.totalRebound,r.net);}
const s=SoftwareModel.preset('central'),before=S.serialize(s);SoftwareModel.preset('high');assert.equal(S.serialize(s),before);assert.deepStrictEqual(S.deserialize(S.serialize(s)),s);
for(const fn of [()=>S.elasticityThreshold(s,'external'),()=>S.revenueThreshold(s)]){const t=fn();assert.equal(t.status,'solved');near(t.result.Htotal,t.result.H0);}
const ids=new Set(D.workbook.Literature.map(x=>x.ID));for(const r of D.ranges)for(const id of (r['Supporting IDs']||'').split(/[,;]\s*/).filter(Boolean))assert(ids.has(id),id);
const html=fs.readFileSync('dist/comparison/index.html','utf8');assert(html.includes('/occupations/software-developers/'));assert(!html.includes('/occupations/software-development/'));
console.log('Software presets, round trip, independent thresholds, source IDs and comparison route passed.');
