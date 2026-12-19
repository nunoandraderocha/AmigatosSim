/* Identidade persistente e narrativa dos gatos (browser + Node). */
(function(root){
'use strict';
const PERSONALITIES=[
 {name:'Curioso',traits:['explorador','atento'],likes:['brinquedos novos','janelas'],dislikes:['barulhos repentinos']},
 {name:'Carinhoso',traits:['afetuoso','sociável'],likes:['festinhas','colo'],dislikes:['ficar sozinho']},
 {name:'Tímido',traits:['observador','reservado'],likes:['cantinhos tranquilos','rotinas'],dislikes:['visitas inesperadas']},
 {name:'Brincalhão',traits:['enérgico','divertido'],likes:['bolinhas','perseguir folhas'],dislikes:['longos períodos sem brincar']},
 {name:'Independente',traits:['calmo','autónomo'],likes:['espaços altos','descansar ao sol'],dislikes:['demasiada agitação']},
 {name:'Guloso',traits:['apreciador','persistente'],likes:['comida húmida','petiscos'],dislikes:['taças vazias']}
];
const ORIGINS=['Chegou à associação à procura de um lugar seguro.','Foi encontrado e recebeu aqui uma oportunidade para recomeçar.','A sua história na associação está apenas a começar.'];
function hash(s){let h=2166136261;for(const c of String(s||'')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function stage(days){if(days<180)return 'Bebé';if(days<730)return 'Jovem';if(days<3650)return 'Adulto';return 'Sénior'}
function ensure(cat,index=0){
 if(!cat||typeof cat!=='object')return cat;
 if(!cat.identity||typeof cat.identity!=='object'){
  const seed=hash(cat.id||cat.name||index),p=PERSONALITIES[seed%PERSONALITIES.length],age=90+(seed%1800);
  cat.identity={ageDays:age,lifeStage:stage(age),personality:p.name,traits:[...p.traits],likes:[...p.likes],dislikes:[...p.dislikes],origin:ORIGINS[seed%ORIGINS.length],history:[],milestones:[],bonds:{},bondLevel:0};
 }
 const id=cat.identity;id.ageDays=Math.max(0,Number(id.ageDays)||0);id.lifeStage=stage(id.ageDays);
 id.history=Array.isArray(id.history)?id.history.slice(-30):[];id.milestones=Array.isArray(id.milestones)?id.milestones:[];
 id.bonds=id.bonds&&typeof id.bonds==='object'?id.bonds:{};id.traits=Array.isArray(id.traits)?id.traits:['singular'];
 id.likes=Array.isArray(id.likes)?id.likes:[];id.dislikes=Array.isArray(id.dislikes)?id.dislikes:[];
 id.personality=id.personality||'Por descobrir';id.origin=id.origin||ORIGINS[0];id.bondLevel=Math.max(0,Math.min(100,Number(id.bondLevel)||0));
 return cat;
}
function record(cat,type,text,day=1){ensure(cat);const id=cat.identity,key=String(type);if(id.milestones.includes(key))return false;
 id.milestones.push(key);id.history.push({day:Math.max(1,Number(day)||1),type:key,text:String(text),atAgeDays:id.ageDays});if(id.history.length>30)id.history.shift();return true}
function advance(cat,days=1,day=1){ensure(cat);const id=cat.identity,old=id.lifeStage;id.ageDays+=Math.max(0,Number(days)||0);id.lifeStage=stage(id.ageDays);
 if(old!==id.lifeStage)record(cat,'life-stage-'+id.lifeStage,'Entrou numa nova etapa da vida: '+id.lifeStage+'.',Math.max(1,Number(day)||1))}
function bond(cat,amount=1){ensure(cat);cat.identity.bondLevel=Math.min(100,cat.identity.bondLevel+Math.max(0,Number(amount)||0))}
function profile(cat){ensure(cat);const i=cat.identity;return {ageDays:i.ageDays,ageText:Math.floor(i.ageDays/30)+' meses',lifeStage:i.lifeStage,personality:i.personality,traits:i.traits,likes:i.likes,dislikes:i.dislikes,origin:i.origin,history:[...i.history],bondLevel:i.bondLevel}}
const api={ensure,record,advance,bond,profile,stage};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.AmigatosIdentity=api;
})(typeof globalThis!=='undefined'?globalThis:this);
