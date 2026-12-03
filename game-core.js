/* AmigatosSim deterministic simulation core (browser + Node). */
(function(root){
'use strict';
const PALETTES=[
 ['#d99b58','#49352b','tabby'],['#eee4d0','#8c7257','patches'],['#34363d','#d9d4c9','solid'],
 ['#c7c0b5','#65584d','smoke'],['#e6c6a2','#9d684e','calico'],['#a8b7c8','#394b60','blue'],
 ['#f1e8dc','#b17d55','cream'],['#8e796b','#3e3029','striped'],['#d7adbb','#715264','spotted'],
 ['#b2c7a2','#526b4c','mackerel'],['#d8d1c5','#6d6963','tuxedo'],['#c58b72','#623e32','ginger']
];
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const cleanName=s=>String(s||'Gato').trim().replace(/\s+/g,' ');
function roman(n){if(n<ROMAN.length)return ROMAN[n];let v=n,out='';for(const [a,b] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(v>=a){out+=b;v-=a}return out}
function uniqueName(wanted,cats,exceptId){
 const base=cleanName(wanted),norm=s=>cleanName(s).toLocaleLowerCase('pt-PT');
 const words=base.split(' '),last=words[words.length-1];
 const family=words.length>1&&ROMAN.includes(last.toUpperCase())?words.slice(0,-1).join(' '):base;
 const matches=[];
 for(const c of cats){
  if(c.id===exceptId)continue;
  const n=cleanName(c.name),lower=n.toLocaleLowerCase('pt-PT'),root=family.toLocaleLowerCase('pt-PT');
  if(lower===root){matches.push({cat:c,suffix:1});continue}
  if(lower.startsWith(root+' ')){
   const suffix=n.slice(family.length).trim().toUpperCase();
   if(ROMAN.includes(suffix))matches.push({cat:c,suffix:fromRoman(suffix)});
  }
 }
 if(!matches.length)return base;
 const root=matches.find(x=>x.suffix===1),first=matches[0].cat.name;
 const firstWords=first.split(' '),firstLast=firstWords[firstWords.length-1];
 const canonical=root?root.cat.name:(firstWords.length>1&&ROMAN.includes(firstLast.toUpperCase())?firstWords.slice(0,-1).join(' '):first);
 let max=1;for(const m of matches)max=Math.max(max,m.suffix);
 let n=max+1,candidate=canonical+' '+roman(n),used=new Set(cats.filter(c=>c.id!==exceptId).map(c=>norm(c.name)));
 while(used.has(norm(candidate)))candidate=canonical+' '+roman(++n);
 return candidate;
}
function fromRoman(s){if(!s)return 1;const map={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let n=0,p=0;for(const ch of s.toUpperCase().split('').reverse()){let v=map[ch]||0;n+=v<p?-v:v;p=v}return n||1}
function visualFor(cats){const used=new Set(cats.map(c=>c.visual&&c.visual.signature).filter(Boolean));for(let i=0;i<10000;i++){const p=PALETTES[i%PALETTES.length],variant=Math.floor(i/PALETTES.length);const v={primary:p[0],secondary:p[1],pattern:p[2],ears:variant%4,tail:(variant>>2)%5,signature:p.join('|')+'|'+variant};if(!used.has(v.signature))return v}throw new Error('Não foi possível gerar aparência única')}
function makeCat(id,name,cats,seed){
 const visual=visualFor(cats);
 return {id,name:uniqueName(name,cats),face:['🐈','🐈‍⬛','🐱','😺','😸','🐾'][cats.length%6],visual,
 hunger:20,thirst:20,bladder:10,sleep:12,happiness:95,health:100,sick:false,
 activity:'A explorar',target:null,action:0,actionType:null,exposure:{hunger:0,thirst:0,sleep:0,litter:0}};
}
function migrateFree(f){
 f=f||{};f.size=Math.max(3,Number(f.size)||9);
 if(!Array.isArray(f.tiles))f.tiles=Array(f.size*f.size).fill('');
 if(!Array.isArray(f.residents)){f.residents=[];for(let i=0;i<(Number(f.cats)||3);i++)f.residents.push(makeCat('cat-'+(i+1),['Mimi','Tareco','Pipoca'][i%3],f.residents,i));}
 f.residents.forEach((c,i)=>{
  c.id=c.id??('cat-'+(i+1));c.name=cleanName(c.name)||'Gato';
  if(!c.visual)c.visual=visualFor(f.residents.filter(x=>x!==c));
  for(const [k,v] of Object.entries({hunger:20,thirst:20,bladder:10,sleep:12,happiness:90,health:100,action:0}))if(!Number.isFinite(c[k]))c[k]=v;
  c.exposure=c.exposure||{hunger:0,thirst:0,sleep:0,litter:0};
  c.sick=!!c.sick;c.target=c.target??null;c.actionType=c.actionType||null;if(!Number.isFinite(c.pos))c.pos=i%(f.size*f.size);
 });
 const used=[];
 f.residents.forEach(c=>{const original=c.name;c.name=uniqueName(original,used);used.push(c)});
 f.installations=f.installations||{};
 f.tiles.forEach((t,i)=>{if(t&&!f.installations[i])f.installations[i]={id:'inst-'+i,type:t,uses:0,dirty:false,occupiedBy:null,stock:t==='bowl'?true:t==='water'?true:false,capacity:1}});
 f.dirt=Array.isArray(f.dirt)?f.dirt:Array(f.size*f.size).fill(false);
 while(f.dirt.length<f.size*f.size)f.dirt.push(false);
 f.tasks=Array.isArray(f.tasks)?f.tasks:[];
 for(const [k,v] of Object.entries({money:300,food:12,litter:9,meds:2,day:1,dirty:0}))if(!Number.isFinite(f[k]))f[k]=v;
 f.cats=f.residents.length;f.dirty=f.dirt.filter(Boolean).length;
 f.nextId=Number(f.nextId)||f.residents.length+1;
 return f;
}
function available(f,type){return Object.entries(f.installations).find(([i,b])=>b.type===type&&!b.dirty&&!b.occupiedBy&&(type!=='litter'||b.stock&&b.uses<10)&&Number(i)>=0)}
function startTask(f,task){if(f.tasks.some(t=>t.status==='running'))return {ok:false,error:'Já existe uma tarefa em curso.'};f.tasks.push({...task,status:'running',remaining:task.duration,applied:false});return {ok:true}}
function build(f,i,type,cost){if(f.tiles[i])return {ok:false,error:'Célula ocupada.'};if(f.money<cost)return {ok:false,error:'Moedas insuficientes.'};f.money-=cost;f.tiles[i]=type;f.installations[i]={id:'inst-'+f.nextId++,type,uses:0,dirty:false,occupiedBy:null,stock:type!=='litter',capacity:1};return {ok:true}}
function maintain(f,i){const b=f.installations[i];if(!b||b.type!=='litter')return {ok:false,error:'Não existe caixa de areia.'};if(b.occupiedBy)return {ok:false,error:'A caixa está ocupada.'};if(b.stock&&!b.dirty&&b.uses===0)return {ok:false,error:'A caixa já está pronta.'};if(f.litter<1)return {ok:false,error:'Não tens areia.'};const t=startTask(f,{kind:'maintain',target:Number(i),duration:4,cost:0,resource:{litter:1}});if(!t.ok)return t;f.litter--;b.maintenance=true;return t}
function cleanTile(f,i){if(!f.dirt[i])return {ok:false,error:'Esta quadrícula já está limpa.'};const t=startTask(f,{kind:'cleanTile',target:Number(i),duration:2,cost:0});return t}
function adopt(f,name){const capacity=3+Object.values(f.installations).filter(b=>b.type==='shelter').length*2;if(f.residents.length>=capacity)return {ok:false,error:'Constrói um abrigo para receber mais gatos.'};if(f.money<100)return {ok:false,error:'Moedas insuficientes.'};f.money-=100;const c=makeCat('cat-'+f.nextId++,name||'Gato',f.residents);f.residents.push(c);f.cats=f.residents.length;return {ok:true,cat:c}}
function treat(f,id){const c=f.residents.find(x=>x.id===id);if(!c||!c.sick)return {ok:false,error:'Este gato não precisa de tratamento.'};if(f.meds<1)return {ok:false,error:'Não tens medicamentos.'};f.meds--;c.sick=false;c.health=Math.max(75,c.health);c.exposure={hunger:0,thirst:0,sleep:0,litter:0};return {ok:true}}
function rename(f,id,name){const c=f.residents.find(x=>x.id===id);if(!c)return {ok:false,error:'Gato não encontrado.'};c.name=uniqueName(name,f.residents,id);return {ok:true,name:c.name}}
function finishAction(f,c){
 const b=f.installations[c.target];if(b&&b.occupiedBy===c.id)b.occupiedBy=null;
 if(c.actionType==='eat'){c.hunger=Math.max(0,c.hunger-75);f.money+=2}
 if(c.actionType==='drink'){c.thirst=Math.max(0,c.thirst-82);f.money+=2}
 if(c.actionType==='litter'){c.bladder=Math.max(0,c.bladder-88);if(b){b.uses++;if(b.uses>=10){b.dirty=true;b.stock=false}}}
 if(c.actionType==='sleep')c.sleep=Math.max(0,c.sleep-78);
 c.activity='A passear';c.target=null;c.action=0;c.actionType=null;
}
function soil(f,c){const i=c.pos??0;f.dirt[i]=true;f.dirty=f.dirt.filter(Boolean).length;c.bladder=Math.max(0,c.bladder-75);c.exposure.litter=(c.exposure.litter||0)+1}
function tick(f,minutes){
 const steps=Math.max(1,Math.floor(minutes/15));
 for(let step=0;step<steps;step++){
  f.residents.forEach(c=>{
   if(!Number.isFinite(c.pos))c.pos=0;
   c.hunger=Math.min(100,c.hunger+.85);c.thirst=Math.min(100,c.thirst+1.05);c.bladder=Math.min(100,c.bladder+.65);c.sleep=Math.min(100,c.sleep+.32);
   c.exposure.hunger=c.hunger>75?c.exposure.hunger+1:0;c.exposure.thirst=c.thirst>75?c.exposure.thirst+1:0;c.exposure.sleep=c.sleep>85?c.exposure.sleep+1:0;
   if(c.action>0){c.action--;if(c.action===0)finishAction(f,c);return}
   const needs=[['bowl',c.hunger,48,'eat'],['water',c.thirst,43,'drink'],['litter',c.bladder,45,'litter'],['shelter',c.sleep,48,'sleep']].sort((a,b)=>b[1]-a[1]);
   let choice=needs.find(n=>n[1]>n[2]&&available(f,n[0]));
   if(choice){const [idx,b]=available(f,choice[0]);const target=Number(idx);
    if(c.pos!==target){const x=c.pos%f.size,y=Math.floor(c.pos/f.size),tx=target%f.size,ty=Math.floor(target/f.size);if(x!==tx)c.pos+=Math.sign(tx-x);else c.pos+=Math.sign(ty-y)*f.size;c.target=target;c.activity='A caminho';return}
    if(choice[0]==='bowl'&&f.food<=0)return;if(choice[0]==='litter'&&f.litter<0)return;
    if(choice[0]==='bowl')f.food--;b.occupiedBy=c.id;c.target=target;c.actionType=choice[3];c.activity=({eat:'A comer',drink:'A beber',litter:'A usar a areia',sleep:'A dormir'})[choice[3]];c.action=choice[3]==='sleep'?5:choice[3]==='drink'?2:3;return;
   }
   if(c.bladder>80&&!available(f,'litter'))soil(f,c);
   c.happiness=Math.max(0,100-(Math.max(0,c.hunger-65)+Math.max(0,c.thirst-65)+Math.max(0,c.bladder-75)+Math.max(0,c.sleep-78))*.7);
   const env=f.dirt.filter(Boolean).length/(f.size*f.size);
   if(env>.12||c.exposure.hunger>8||c.exposure.thirst>8||c.exposure.sleep>12||c.exposure.litter>5)c.health=Math.max(0,c.health-(env>.12?1.2:.5));
   if(c.health<55)c.sick=true;
  });
  f.tasks.forEach(t=>{if(t.status!=='running')return;t.remaining--;if(t.remaining>0)return;if(t.kind==='maintain'){const b=f.installations[t.target];if(b){b.uses=0;b.dirty=false;b.stock=true;b.maintenance=false}}if(t.kind==='cleanTile'){f.dirt[t.target]=false;f.money+=1}t.status='completed';t.applied=true});
  f.tasks=f.tasks.filter(t=>t.status==='running');
 }
 f.dirty=f.dirt.filter(Boolean).length;
}
const api={migrateFree,uniqueName,makeCat,build,maintain,cleanTile,adopt,rename,treat,tick,available};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.AmigatosCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
