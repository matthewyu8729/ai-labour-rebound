const fs=require('fs'),vm=require('vm'),assert=require('assert');
for(const f of ['model','scenario-model','rebound-story'])vm.runInThisContext(fs.readFileSync(__dirname+'/dist/'+f+'.js','utf8'));
const near=(a,b)=>assert(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),`${a} != ${b}`);
let count=0;function test(name,fn){fn();count++;console.log('PASS '+name);}
test('Default visual narrative matches the unchanged calculation',()=>{
 const r=ScenarioModel.calculate(ScenarioModel.example()),d=ReboundStory.stages(r);
 assert.equal(ReboundStory.headline(r),'89% of saved hours return');assert.equal(d.length,4);
 near(d[0].value,2000);near(d[1].value,-400);near(d[2].value,356.352499790);near(d[3].value,1956.352499790);
 near(r.H0-r.Htotal,43.647500210);
});
test('Contributions and connected levels reproduce final hours across assumptions',()=>{
 for(const g of [0,.25,1,2])for(const tau of [0,.5,1])for(const epsilon of [0,.8,1,2])for(const M of [0,5000]){
  const s=ScenarioModel.example(),m=s.segments[0];m.time.three.g=g;m.market.tau=tau;m.demand.epsilon=epsilon;s.M=M;
  const r=ScenarioModel.calculate(s),d=ReboundStory.stages(r);assert(r.valid&&r.totalValid);
  near(d.slice(0,-1).reduce((a,x)=>a+x.value,0),r.Htotal);
  near(d[1].from,r.H0);near(d[1].to,d[2].from);near(d[2].to,r.Hexisting);
  assert.equal(d.some(x=>x.id==='new'),r.Hnew>0);
  for(const width of [310,360,500,900]){const l=ReboundStory.layout(d,[],width,270);for(const b of l.bars){assert(b.x>=0&&b.x+b.width<=width);assert(b.height>=0&&Number.isFinite(b.y));near(b.height,Math.abs(l.y(b.from)-l.y(b.to)));}}
 }
});
test('Drag outlines retain the actual starting levels on the same scale',()=>{
 const s=ScenarioModel.example(),before=ReboundStory.stages(ScenarioModel.calculate(s));s.segments[0].time.three.g=.26;
 const after=ReboundStory.stages(ScenarioModel.calculate(s)),l=ReboundStory.layout(after,before,900,270);
 assert.equal(l.ghosts.length,4);near(l.ghosts[1].y,Math.min(l.y(before[1].from),l.y(before[1].to)));assert.notEqual(l.ghosts[1].height,l.bars[1].height);
});
test('Undefined, contraction, backfire and partial totals use honest headlines',()=>{
 const s=ScenarioModel.example();s.comparison.mode='time';s.comparison.timeSaving=0;assert.equal(ReboundStory.headline(ScenarioModel.calculate(s)),'No initial hours saved');
 s.comparison.mode='scenario';s.segments=s.segments.filter(x=>x.type==='market');s.segments[0].market.k=30;s.segments[0].demand.epsilon=2;
 assert.equal(ReboundStory.headline(ScenarioModel.calculate(s)),'Demand removes even more hours');
 s.segments[0].market.k=0;assert.equal(ReboundStory.headline(ScenarioModel.calculate(s)),'225% of saved hours return');
 s.benchmarkId='missing';s.M=100;const r=ScenarioModel.calculate(s);assert.equal(ReboundStory.headline(r),'Choose a benchmark for new services');assert.equal(ReboundStory.stages(r).at(-1).label,'Existing hours');
 assert.equal(ReboundStory.stages({valid:false}).length,0);
});
console.log(count+' waterfall acceptance groups passed.');
