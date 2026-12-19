/* Versioned save migration for AmigatosSim (browser + Node). */
(function(root){
'use strict';
const CURRENT_VERSION=3;
function clone(value){return JSON.parse(JSON.stringify(value));}
function numberOr(value,fallback){return Number.isFinite(value)?value:fallback;}
function migrate(raw,defaults,migrateFree,levelCount){
 const base=clone(defaults);
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return base;
 const save={...base,...raw};
 save.schemaVersion=CURRENT_VERSION;
 save.money=numberOr(raw.money,base.money);
 save.food=numberOr(raw.food,base.food);
 save.litter=numberOr(raw.litter,base.litter);
 save.meds=numberOr(raw.meds,base.meds);
 save.dirty=numberOr(raw.dirty,base.dirty);
 save.level=Math.min(levelCount,Math.max(1,Math.floor(numberOr(raw.level,base.level))));
 save.unlocked=Math.min(levelCount,Math.max(save.level,Math.floor(numberOr(raw.unlocked,base.unlocked))));
 save.day=Math.max(1,Math.floor(numberOr(raw.day,base.day)));
 save.dayDone=Math.max(0,Math.floor(numberOr(raw.dayDone,base.dayDone)));
 save.started=!!raw.started;
 save.cats=Array.isArray(raw.cats)?raw.cats:[];
 save.log=Array.isArray(raw.log)?raw.log.slice(-35):base.log;
 const free={...base.free,...(raw.free&&typeof raw.free==='object'?raw.free:{})};
 save.free=typeof migrateFree==='function'?migrateFree(free):free;
 return save;
}
const api={CURRENT_VERSION,migrate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.AmigatosSave=api;
})(typeof globalThis!=='undefined'?globalThis:this);
