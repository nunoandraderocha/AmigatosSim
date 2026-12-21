const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../game-core.js');
const Save = require('../save-core.js');
const Identity = require('../cat-identity.js');
const fs = require('node:fs');
const vm = require('node:vm');
function state(){return G.migrateFree({size:3,tiles:Array(9).fill(''),residents:[],money:500,food:10,litter:10,meds:2})}
test('nomes repetidos recebem sufixos romanos e comparação ignora caixa/espaços',()=>{
 const f=state();for(const n of ['Matias','matias',' Matias ','MATIAS']){const c=G.makeCat('x'+f.residents.length,n,f.residents);f.residents.push(c)}
 assert.deepEqual(f.residents.map(c=>c.name),['Matias','Matias II','Matias III','Matias IV']);
});
test('renomeação não cria duplicados',()=>{const f=state();const a=G.makeCat('a','Lua',[]),b=G.makeCat('b','Mimi',[a]);f.residents=[a,b];assert.deepEqual(G.rename(f,'b',' lua '),{ok:true,name:'Lua II'})});
test('comedouro básico bloqueia concorrência e paga 2 moedas por refeição concluída',()=>{
 const f=state();G.build(f,0,'bowl',0);f.residents=[G.makeCat('a','A',[]),G.makeCat('b','B',[])];f.residents.forEach(c=>{c.hunger=90;c.pos=1});G.tick(f,15);assert.equal(f.residents[0].pos,0);G.tick(f,15);
 assert.equal(Object.values(f.installations)[0].occupiedBy,'a');assert.equal(f.money,500);
 G.tick(f,45);assert.equal(f.money,502);assert.equal(f.residents[0].hunger<90,true);
});
test('bebedouro paga exatamente 2 moedas após beber',()=>{
 const f=state();G.build(f,0,'water',0);const c=G.makeCat('a','A',[]);c.thirst=90;f.residents=[c];G.tick(f,15);G.tick(f,30);assert.equal(f.money,502);
});
test('caixa nova começa vazia e manutenção abastece; décima utilização bloqueia',()=>{
 const f=state();G.build(f,0,'litter',0);const b=f.installations[0];assert.equal(b.stock,false);
 f.litter=1;assert.equal(G.maintain(f,0).ok,true);G.tick(f,60);assert.equal(b.stock,true);
 for(let n=0;n<10;n++){const c=G.makeCat('c'+n,'G'+n,[]);c.bladder=90;f.residents=[c];G.tick(f,15);G.tick(f,45)}
 assert.equal(b.uses,10);assert.equal(b.dirty,true);assert.equal(G.available(f,'litter'),undefined);
});
test('limpar uma quadrícula suja paga uma moeda uma única vez',()=>{
 const f=state();f.dirt[4]=true;assert.equal(G.cleanTile(f,4).ok,true);G.tick(f,30);assert.equal(f.money,501);assert.equal(G.cleanTile(f,4).ok,false);assert.equal(f.money,501);
});
test('gatos sem caixa disponível sujam o chão',()=>{
 const f=state();const c=G.makeCat('a','A',[]);c.bladder=95;c.pos=4;f.residents=[c];G.tick(f,15);assert.equal(f.dirt[4],true);
});
test('identidade visual permanece única e persistente',()=>{const f=state();const a=G.makeCat('a','A',[]),b=G.makeCat('b','B',[a]);assert.notEqual(a.visual.signature,b.visual.signature);const saved=JSON.parse(JSON.stringify({residents:[a,b]}));assert.equal(saved.residents[0].visual.signature,a.visual.signature)});
test('doença pode ser tratada com medicamento',()=>{const f=state();const c=G.makeCat('a','A',[]);c.sick=true;c.health=40;f.residents=[c];assert.equal(G.treat(f,'a').ok,true);assert.equal(c.sick,false);assert.equal(c.health,75);assert.equal(f.meds,1)});
test('instalações mantêm capacidade unitária e tarefas persistem até concluir',()=>{
 const f=state();G.build(f,0,'bowl',0);const c=G.makeCat('a','A',[]);c.hunger=90;f.residents=[c];G.tick(f,15);assert.equal(f.installations[0].occupiedBy,'a');assert.equal(c.action,3);
});

test('browser script parses without syntax errors',()=>{const html=fs.readFileSync(require.resolve('../index.html'),'utf8');const script=html.split('<script>')[1].split('</script>')[0];assert.doesNotThrow(()=>new vm.Script(script))});

test('gatos deslocam-se por quadrículas até à instalação',()=>{const f=state();G.build(f,8,'bowl',0);const c=G.makeCat('a','A',[]);c.hunger=90;c.pos=0;f.residents=[c];G.tick(f,15);assert.equal(c.pos,1);assert.equal(c.action,0)});

test('legacy saves receive missing defaults without losing campaign or free-mode progress',()=>{
 const legacy={level:2,unlocked:2,day:3,money:125,cats:[],free:{size:3,tiles:Array(9).fill(''),residents:[],money:77,food:4,litter:2,meds:1}};
 const free=G.migrateFree(legacy.free);
 assert.equal(legacy.level,2);
 assert.equal(legacy.unlocked,2);
 assert.equal(legacy.day,3);
 assert.equal(legacy.money,125);
 assert.equal(free.money,77);
 assert.equal(free.food,4);
 assert.equal(free.litter,2);
 assert.equal(free.meds,1);
 assert.equal(free.size,3);
});

test('save migration versions old campaign saves and preserves progress',()=>{
 const defaults={schemaVersion:Save.CURRENT_VERSION,money:300,food:12,litter:9,meds:2,dirty:0,level:1,unlocked:1,day:1,dayDone:0,started:false,cats:[],log:['welcome'],free:{size:9,tiles:Array(81).fill(''),residents:[],money:300,food:12,litter:9,meds:2}};
 const legacy={money:125,food:5,level:2,unlocked:2,day:3,dayDone:1,started:true,cats:[{name:'Tareco'}],log:['dia anterior'],free:{size:3,tiles:Array(9).fill(''),residents:[],money:77,food:4,litter:2,meds:1}};
 const migrated=Save.migrate(legacy,defaults,G.migrateFree,3);
 assert.equal(migrated.schemaVersion,4);
 assert.equal(migrated.money,125);
 assert.equal(migrated.level,2);
 assert.equal(migrated.unlocked,2);
 assert.equal(migrated.day,3);
 assert.equal(migrated.dayDone,1);
 assert.equal(migrated.started,true);
 assert.equal(migrated.cats[0].name,'Tareco');
 assert.deepEqual(migrated.log,['dia anterior']);
 assert.equal(migrated.free.money,77);
 assert.equal(migrated.free.food,4);
 assert.equal(migrated.free.litter,2);
 assert.equal(migrated.free.meds,1);
 assert.equal(migrated.free.size,3);
 assert.equal(defaults.schemaVersion,4);
});
test('save migration fills missing fields and clamps invalid campaign progression',()=>{
 const defaults={schemaVersion:4,money:300,food:12,litter:9,meds:2,dirty:0,level:1,unlocked:1,day:1,dayDone:0,started:false,cats:[],log:['welcome'],free:{size:9,tiles:Array(81).fill(''),residents:[],money:300,food:12,litter:9,meds:2}};
 const migrated=Save.migrate({level:99,unlocked:0,day:-4,free:{}},defaults,G.migrateFree,3);
 assert.equal(migrated.schemaVersion,4);
 assert.equal(migrated.level,3);
 assert.equal(migrated.unlocked,3);
 assert.equal(migrated.day,1);
 assert.deepEqual(migrated.log,['welcome']);
 assert.equal(migrated.free.size,9);
 assert.equal(migrated.free.tiles.length,81);
});

test('identidade dos gatos é estável e inclui personalidade, preferências e origem',()=>{
 const cat={id:'cat-unique-42',name:'Pipoca'};
 Identity.ensure(cat);
 const first=JSON.stringify(cat.identity);
 Identity.ensure(cat);
 assert.equal(JSON.stringify(cat.identity),first);
 assert.ok(cat.identity.personality);
 assert.ok(cat.identity.likes.length>0);
 assert.ok(cat.identity.dislikes.length>0);
 assert.ok(cat.identity.origin);
});
test('história regista acontecimentos uma única vez e mantém o laço com a equipa',()=>{
 const cat={id:'story-cat',name:'Amora'};
 assert.equal(Identity.record(cat,'arrival','Chegou à associação.',1),true);
 assert.equal(Identity.record(cat,'arrival','Chegou novamente.',2),false);
 Identity.bond(cat,12);
 const profile=Identity.profile(cat);
 assert.equal(profile.history.length,1);
 assert.equal(profile.history[0].text,'Chegou à associação.');
 assert.equal(profile.bondLevel,12);
});

test('relações entre gatos evoluem deterministicamente e ficam registadas nas fichas',()=>{
 const a={id:'a',name:'Lua'},b={id:'b',name:'Mimi'};
 const first=Identity.socialize([a,b],2,4);
 assert.equal(first.length,2);
 assert.ok(a.identity.bonds.b.interactions>0);
 assert.equal(a.identity.bonds.b.score,b.identity.bonds.a.score);
 assert.ok(a.identity.history.some(e=>e.type.startsWith('social-')));
 const before=a.identity.bonds.b.score;
 Identity.socialize([a,b],2,4);
 assert.equal(a.identity.bonds.b.score,before);
});
test('perfil apresenta relações identificadas pelo nome do outro gato',()=>{
 const a={id:'a',name:'Lua'},b={id:'b',name:'Mimi'};
 Identity.socialize([a,b],1,1);
 const p=Identity.profile(a,[a,b]);
 assert.equal(p.relationships[0].name,'Mimi');
});

test('idade evolui e atualiza etapa de vida',()=>{
 const cat={id:'age-cat',name:'Tareco',identity:{ageDays:179}};
 Identity.ensure(cat);
 Identity.advance(cat,2);
 assert.equal(cat.identity.lifeStage,'Jovem');
 assert.ok(cat.identity.history.some(e=>e.type==='life-stage-Jovem'));
});
