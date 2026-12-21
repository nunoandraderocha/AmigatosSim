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
function addStory(cat,type,text,day){ensure(cat);const i=cat.identity;i.history.push({day:Math.max(1,Number(day)||1),type:String(type),text:String(text),atAgeDays:i.ageDays});if(i.history.length>30)i.history.shift()}
function socialize(cats,day=1,step=0){
 const events=[];if(!Array.isArray(cats)||cats.length<2)return events;
 const ordered=cats.slice().sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 for(let n=0;n<ordered.length;n++){
  const a=ordered[n],b=ordered[(n+1)%ordered.length];if(a===b)continue;ensure(a);ensure(b);
  const key=String(b.id),reverse=String(a.id),ai=a.identity,bi=b.identity;
  ai.bonds[key]=ai.bonds[key]&&typeof ai.bonds[key]==='object'?ai.bonds[key]:{score:0,interactions:0};
  bi.bonds[reverse]=bi.bonds[reverse]&&typeof bi.bonds[reverse]==='object'?bi.bonds[reverse]:{score:0,interactions:0};
  const interactionKey=String(day)+'-'+String(step);if(ai.bonds[key].lastInteractionKey===interactionKey)continue;
  ai.bonds[key].lastInteractionKey=interactionKey;bi.bonds[reverse].lastInteractionKey=interactionKey;
  const seed=hash([a.id,b.id,day,step].sort().join('|')),friendly=(seed%10)<7;
  const delta=friendly?2:-1;
  ai.bonds[key].score=Math.max(-20,Math.min(100,(Number(ai.bonds[key].score)||0)+delta));
  bi.bonds[reverse].score=Math.max(-20,Math.min(100,(Number(bi.bonds[reverse].score)||0)+delta));
  ai.bonds[key].interactions=(Number(ai.bonds[key].interactions)||0)+1;bi.bonds[reverse].interactions=(Number(bi.bonds[reverse].interactions)||0)+1;
  const label=friendly?'passaram algum tempo juntos':'precisaram de algum espaço';
  const event={a:a.name,b:b.name,friendly,score:ai.bonds[key].score};
  addStory(a,'social-'+day+'-'+step+'-'+key,a.name+' e '+b.name+' '+label+'.',day);
  addStory(b,'social-'+day+'-'+step+'-'+reverse,b.name+' e '+a.name+' '+label+'.',day);
  events.push(event);
 }
 return events;
}
function relationships(cat,cats){ensure(cat);return Object.entries(cat.identity.bonds).map(([id,r])=>{const other=cats.find(x=>String(x.id)===id);return other?{id,name:other.name,score:Number(r.score)||0,interactions:Number(r.interactions)||0}:null}).filter(Boolean).sort((a,b)=>b.score-a.score)}
function profile(cat,cats=[]){ensure(cat);const i=cat.identity;return {ageDays:i.ageDays,ageText:Math.floor(i.ageDays/30)+' meses',lifeStage:i.lifeStage,personality:i.personality,traits:i.traits,likes:i.likes,dislikes:i.dislikes,origin:i.origin,history:[...i.history],bondLevel:i.bondLevel,relationships:relationships(cat,cats)}}
const api={ensure,record,advance,bond,profile,stage,socialize,relationships};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.AmigatosIdentity=api;
})(typeof globalThis!=='undefined'?globalThis:this);
