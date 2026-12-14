(function(root){
'use strict';
const palette={baseline:'#D8CCFF',saved:'#FF8A50',restored:'#46E1BB',new:'#86C9FF',final:'#D8CCFF'};
function stages(r){
 if(!r.valid)return [];
 const result=[{id:'baseline',label:'Baseline',from:0,to:r.H0,value:r.H0,explanation:'Paid human hours needed at the original output, before the additional AI adoption.'},{id:'saved',label:'Saved by AI',from:r.H0,to:r.Hfixed,value:-r.S,explanation:'Hours removed when AI delivers the original amount of comparable work.'},{id:'restored',label:'Restored',from:r.Hfixed,to:r.Hexisting,value:r.Hexisting-r.Hfixed,explanation:'Hours brought back by existing-service purchases and funded workload responses.'}];
 if(r.totalValid&&r.Hnew>0)result.push({id:'new',label:'New services',from:r.Hexisting,to:r.Htotal,value:r.Hnew,explanation:'Additional hours from genuinely new services, counted once.'});
 result.push({id:'final',label:r.totalValid?'Final hours':'Existing hours',from:0,to:r.totalValid?r.Htotal:r.Hexisting,value:r.totalValid?r.Htotal:r.Hexisting,explanation:r.totalValid?'Total paid human hours after existing-work responses and new services.':'Existing-work hours only; the final total still needs a new-service benchmark.'});
 return result;
}
function headline(r){
 if(!r.valid)return 'Check the scenario inputs';
 if(!r.totalValid)return 'Choose a benchmark for new services';
 if(r.totalRebound===null)return 'No initial hours saved';
 if(r.totalRebound<0)return 'Demand removes even more hours';
 const n=new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(r.totalRebound);
 return n+'% of saved hours return';
}
function layout(data,previous=[],width=800,height=300){
 const left=38,right=width<450?80:100,top=38,bottom=55,plot=width-left-right;
 const max=Math.max(1,...data.flatMap(d=>[d.from,d.to]),...previous.flatMap(d=>[d.from,d.to]))*1.13;
 const y=v=>top+(max-v)/max*(height-top-bottom),slot=plot/data.length,bw=slot*.62;
 const bars=data.map((d,i)=>({...d,x:left+slot*i+(slot-bw)/2,width:bw,y:Math.min(y(d.from),y(d.to)),height:Math.abs(y(d.from)-y(d.to)),endY:y(d.to),color:palette[d.id]}));
 const ghosts=previous.map(d=>{const target=bars.find(x=>x.id===d.id);return target?{...target,y:Math.min(y(d.from),y(d.to)),height:Math.abs(y(d.from)-y(d.to))}:null;}).filter(Boolean);
 return {bars,ghosts,y,max,left,right,height,width};
}
root.ReboundStory={palette,stages,headline,layout};
})(globalThis);
