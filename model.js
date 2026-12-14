(function(root){
  'use strict';
  const defaults={g:25,a:100,z:0,h0:1,w:100,k:0,tau:100,P0:100,epsilon:0.8,Q0:1000,M:0};
  const purchases=(Q0,P1,P0,epsilon)=>Q0*Math.pow(P1/P0,-epsilon);
  function calculate(x,override={}){
    const positive=['h0','P0','Q0'], bounded=['a','z','tau'];
    for(const name of Object.keys(defaults)){
      if(!Number.isFinite(x[name]) || x[name]<0 || (positive.includes(name)&&x[name]===0) || (bounded.includes(name)&&x[name]>100))
        return {valid:false,error:'Check your inputs: hours, baseline price and baseline volume must be positive; other inputs must be nonnegative. Shares and pass-through must be between 0% and 100%.'};
    }
    const g=x.g/100,a=x.a/100,z=x.z/100,tau=x.tau/100;
    const r=override.r ?? (1-z)*((1-a)+a/(1+g)),h1=x.h0*r,H0=x.h0*x.Q0,Hfixed=h1*x.Q0,S=H0-Hfixed;
    const saving=x.w*(x.h0-h1)-x.k,P1=override.price ?? (x.P0-tau*saving);
    const base={r,h1,H0,Hfixed,S,saving,P1};
    if(P1<=0) return {...base,valid:false,error:'The implied price is zero or negative. This is outside the constant-elasticity demand model. Reduce pass-through or labour savings, or raise the baseline price. Demand-dependent results are suspended; no substitute price is used.'};
    const Q1=purchases(x.Q0,P1,x.P0,x.epsilon),Hexisting=h1*Q1,lambda=h1/P1,Hnew=x.M*lambda,Htotal=Hexisting+Hnew;
    const result={...base,Q1,Hexisting,lambda,Hnew,Htotal,existingNet:100*(Hexisting/H0-1),net:100*(Htotal/H0-1),growth:100*(Q1/x.Q0-1),requiredGrowth:h1>0?100*(1/r-1):null,newRevenue:lambda>0?Math.max(0,(H0-Hexisting)/lambda):null,existingRebound:S>0?100*(Hexisting-Hfixed)/S:null,totalRebound:S>0?100*(Htotal-Hfixed)/S:null};
    if(Object.values(result).some(v=>typeof v==='number'&&!Number.isFinite(v))) return {...base,valid:false,error:'These inputs produce numbers beyond the calculator’s numerical range. Reduce elasticity, volume or the size of the price change.'};
    return {...result,valid:true};
  }
  function classify(value){
    if(value===null) return {label:'Undefined',tone:'neutral',description:'Rebound undefined: no initial human hours were saved.'};
    const tol=1e-7;
    if(Math.abs(value)<=tol) return {label:'No rebound',tone:'neutral',description:'None of the initially saved hours return.'};
    if(Math.abs(value-100)<=tol) return {label:'Full rebound',tone:'full',description:'Human hours return to baseline.'};
    if(value<0) return {label:'Demand contraction',tone:'negative',description:'Demand contracts and human hours fall further than under fixed output.'};
    if(value<100) return {label:'Partial rebound',tone:'partial',description:'Some saved hours return, but hours remain below baseline.'};
    return {label:'Backfire',tone:'backfire',description:'More human labour is required than without the AI productivity gain.'};
  }
  root.ReboundModel={defaults,calculate,classify,purchases};
})(typeof globalThis!=='undefined'?globalThis:this);
