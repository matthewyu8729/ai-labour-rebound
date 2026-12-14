'use strict';
(function(){
 const flowURL=new URL('./model-flow/',document.currentScript.src).href;
 function scenarioLink(hash=''){try{if(typeof scenario!=='undefined')return flowURL+'?'+new URLSearchParams({scenario:JSON.stringify(scenario)})+hash;}catch{}return flowURL+hash;}
 // Navigation carries the active scenario too, rather than silently loading defaults.
 document.querySelectorAll('.model-flow-nav').forEach(a=>a.addEventListener('click',()=>{a.href=scenarioLink();}));
 function install(){
  if(document.getElementById('follow-model-link'))return;
  const epsilon=document.querySelector('input[type=number][data-path$=".demand.epsilon"]'),derived=document.querySelector('[data-derived="buyers"]'),buyer=document.querySelector('input[type=number][data-path$=".demand.buyers.v"]');
  const target=epsilon?.closest('.control,.law-field')||derived||buyer?.closest('.control,.law-field');if(!target)return;
  const a=document.createElement('a');a.id='follow-model-link';a.className='follow-model-link';a.href=flowURL+'#elasticity';a.innerHTML='<span class="flow-spark" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>Follow the model</strong><small>See how inputs reach the final result</small></span>';a.addEventListener('click',()=>{a.href=scenarioLink('#elasticity');});
  const panel=target.closest('.worksheet');
  if(panel&&panel.parentElement?.id==='editor'){
   const column=document.createElement('div');column.className='buyer-response-column';panel.replaceWith(column);column.append(panel,a);
  }else{const group=target.closest('.law-group,.law-controls-section');if(group)group.after(a);else target.after(a);}
 }
 new MutationObserver(install).observe(document.body,{childList:true,subtree:true});install();
})();
