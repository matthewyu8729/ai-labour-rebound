const fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements={};global.document={querySelectorAll(){return [];},getElementById(id){return elements[id]??(elements[id]={innerHTML:'',textContent:'',clientWidth:430});}};
for(const f of ['model','scenario-model','graphs'])vm.runInThisContext(fs.readFileSync(__dirname+'/dist/'+f+'.js','utf8'));
global.SM=ScenarioModel;global.format=graphNumber;global.money=n=>'$'+graphNumber(n);
vm.runInThisContext(fs.readFileSync(__dirname+'/dist/scenario-charts.js','utf8'));
let checks=0;
for(const width of [310,430,850])for(const kind of ['default','funded','tasks','buyers','empty','missingBenchmark','invalidPrice','noSaving','automated']){
 const s=SM.example();let active=0;
 if(kind==='funded')active=1;if(kind==='tasks')s.segments[0].time.method='tasks';if(kind==='buyers')s.segments[0].demand.method='buyers';if(kind==='empty')s.segments=[];if(kind==='missingBenchmark'){s.M=100;s.benchmarkId='deleted';}if(kind==='invalidPrice')s.segments[0].time.three.z=1;if(kind==='noSaving')s.segments.forEach(x=>x.time.three.g=0);if(kind==='automated'){s.segments.forEach(x=>x.time.three.z=1);s.segments[0].market.tau=.5;}
 for(const view of ['waterfall','demand','heatmap','sales','market','time']){document.getElementById('econ-chart').clientWidth=width;drawScenarioCharts(s,SM.calculate(s),active,view);assert(!/NaN|Infinity/.test(elements['econ-chart'].innerHTML),kind+' '+view);checks++;}
}
console.log(checks+' occupation-chart checks passed across all views, widths and model boundary states.');
