(function(root){
function preset(key){const s=ScenarioModel.copy(LawyerData.central),external=s.segments.find(x=>x.id==='external');
 if(key==='low'){external.market.tau=0;s.segments.filter(x=>x.type==='funded').forEach(x=>{x.D=1;x.F=.98;});s.M=0;}
 if(key==='high'){external.market.tau=1;Object.assign(external.demand.buyers,{d:.1,i:.08,L:1,c:.2,v:1});}
 return s;
}
root.LawyersModel={preset};
})(globalThis);
