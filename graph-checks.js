const fs=require('fs'),vm=require('vm'),assert=require('assert');
vm.runInThisContext(fs.readFileSync(__dirname+'/dist/model.js','utf8'));
const elements={};
global.document={getElementById(id){return elements[id]??(elements[id]={innerHTML:'',textContent:'',clientWidth:430,querySelectorAll(){return [];}});},querySelectorAll(){return [];}};
global.money=n=>'$'+n.toFixed(2);
vm.runInThisContext(fs.readFileSync(__dirname+'/dist/graphs.js','utf8'));
vm.runInThisContext(fs.readFileSync(__dirname+'/dist/learn.js','utf8'));
const base={...ReboundModel.defaults};
let count=0;
for(const width of [310,430,850])for(const change of [{},{epsilon:0,M:20000},{g:0,M:20000},{z:100,tau:50},{k:30,epsilon:2},{z:100},{epsilon:1e10}]){
 const state={...base,...change},result=ReboundModel.calculate(state);
 for(const kind of ['demand','heatmap','waterfall','sales','market','productivity']){
  elements['econ-chart']??document.getElementById('econ-chart');elements['econ-chart'].clientWidth=width;
  vm.runInThisContext(`activeEconomicGraph=${JSON.stringify(kind)}`);
  renderEconomicGraphs(state,result);
  assert(!/NaN|Infinity/.test(elements['econ-chart'].innerHTML),`${kind}: nonfinite SVG geometry`);
  if(result.valid)assert(elements['econ-chart'].innerHTML.includes('<svg'),`${kind}: missing SVG`);
  else assert(elements['econ-chart'].innerHTML.includes('suspended'));
  count++;
 }
}
for(const key of Object.keys(base)){const html=helpMarkup(key);assert(html.includes('Drag higher')&&html.includes('Drag lower'),key+' missing directional help');}
const r=ReboundModel.calculate({...base,epsilon:0,M:20000});
vm.runInThisContext('activeEconomicGraph="waterfall"');renderEconomicGraphs({...base,epsilon:0,M:20000},r);
assert(elements['econ-note'].textContent.includes('1,000 baseline − 200 saved + (0) from existing demand + 200 from new services = 1,000 human hours'));
console.log(`${count} graph render checks passed across 3 widths and 7 scenarios, including invalid prices, undefined rebound, automation and contraction.`);
console.log('11 input explanations include both higher and lower directions; waterfall fixture matches accounting.');
