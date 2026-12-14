(function(root){
 'use strict';
 const key='human-labour-rebound.scenarios.v1';
 function list(storage){const raw=storage.getItem(key);if(!raw)return [];const data=JSON.parse(raw);if(!Array.isArray(data))throw Error('Saved scenario library is not a list.');return data;}
 function save(storage,name,scenario,ui={}){name=String(name).trim();if(!name)throw Error('Give the scenario a name.');if(name.length>100)throw Error('Use a name of 100 characters or fewer.');const snapshot=ScenarioModel.deserialize(ScenarioModel.serialize(scenario));snapshot.name=name;const record={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name,savedAt:new Date().toISOString(),scenario:snapshot,ui:JSON.parse(JSON.stringify(ui))};const records=list(storage);records.unshift(record);storage.setItem(key,JSON.stringify(records));return record;}
 function load(storage,id){const record=list(storage).find(x=>x.id===id);if(!record)throw Error('Saved scenario not found.');return {...record,scenario:ScenarioModel.deserialize(JSON.stringify(record.scenario))};}
 root.ScenarioLibrary={list,save,load};
})(globalThis);
