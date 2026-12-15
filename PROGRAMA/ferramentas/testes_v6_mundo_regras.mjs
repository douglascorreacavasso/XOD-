import assert from 'node:assert/strict';import * as M from '../web/mundo_regras_v6.js';import * as D from '../web/studio_dados.js';
const check=(c,m)=>assert.ok(c,m);
const reward=(id,minLevel,y=0)=>({id,type:'box',x:0,y,z:0,w:1,h:1,d:1,rule:{action:'collect',trigger:'touch',solid:false,rewardCoins:10},economy:{coins:10,once:true},availability:{minLevel}});
const w=D.validarMundo({id:'test',objects:[{id:'piso',w:10,h:.1,d:10,y:-.1},reward('a',0),reward('b',9),reward('alto',0,10),reward('duplicado',0),reward('duplicado',0),{...reward('unknown',0),availability:{minLevel:0,capability:'foo'}}]}).mundo;
let X={economia:{moedas:150}},m=M.prepararMundo(w,1,X.mundosV6);
check(m.pecas.length===5&&m.coletas.length===2,'gates and duplicates');
check(D.caixasDoMundo(m).length===1,'non-solid');
check(!M.recolher(m,m.coletas[0],200,200,0),'far');
check(!M.recolher(m,m.coletas[1],0,0,0),'height');
check(M.recolher(m,m.coletas[0],0,0,0),'contact');
check(!M.recolher(m,m.coletas[0],0,0,0),'duplicate contact');
check(X.economia.moedas===150,'unbanked');
check(M.consolidar(X,m).moedas===10&&X.economia.moedas===160,'return');
check(M.consolidar(X,m).moedas===0&&X.economia.moedas===160,'replay');
X.mundosV6=M.estadoMundos(JSON.parse(JSON.stringify(X.mundosV6)));m=M.prepararMundo(w,10,X.mundosV6);
check(!m.pecas.some(p=>p.id==='a')&&m.pecas.some(p=>p.id==='b'),'revisit');
check(M.recolher(m,m.coletas.find(p=>p.id==='b'),0,0,0),'new level');
m=M.prepararMundo(w,10,X.mundosV6);check(m.pecas.some(p=>p.id==='b')&&X.economia.moedas===160,'rollback');
const livre=D.pontoLivre([],200,0,0,()=>0,{aceita:(x,z)=>Math.abs(x)<20&&Math.abs(z)<20});
check(!!livre&&Math.abs(livre.x)<20&&Math.abs(livre.z)<20,'bounded fallback');
check(D.pontoLivre([],0,0,0,()=>0,{aceita:()=>false})===null,'no allowed point');
for(let i=0;i<1000;i++){const p=D.validarMundo({objects:[reward('r',i%101)]}).mundo.pecas[0];check(M.disponivel(p,i%101),'min');check(!M.disponivel(p,i%101-1),'below');}

console.log('V6 regras do mundo: testes concluídos');
