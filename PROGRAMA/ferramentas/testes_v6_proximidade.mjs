import assert from 'node:assert/strict';import * as P from '../web/proximidade_v6.js';import * as C from '../web/criaturas_v6.js';const check=(c,m)=>assert.ok(c,m);
const wall={id:'a',tipo:'box',x:0,y:0,z:-2,w:1,h:2,d:1,rot:0},back={...wall,id:'b',z:-3},m={id:'m',pecas:[back,wall]},p={x:0,y:0,z:0};
const q=P.observar(m,p);check(q.raios[0].hit.id==='a'&&q.raios[0].hit.distancia===1.5,'occlusion');check(q.raios[4].hit===null,'opposite');check(P.observar(m,p,{ocultas:new Set(['a'])}).raios[0].hit.id==='b','hidden');check(P.observar(m,{...p,y:5}).raios.every(r=>r.hit===null),'height');
check(P.raioPeca({...wall,w:2,d:1,rot:90},{x:0,y:1,z:0},{x:0,z:-1},3)===1,'rotation');
check(P.raioPeca(wall,{x:0,y:1,z:0},{x:0,z:0},3)===null,'zero ray');
const X={};check(P.guardar(X,q),'save');check(!P.guardar(X,q),'duplicate');for(let i=0;i<100;i++)check(P.guardar(X,P.observar(m,{...p,x:i/100+1})),'samples');check(X.proximidadeV6.leituras.length===64,'bounded');check(P.estadoProximidade(JSON.parse(JSON.stringify(X.proximidadeV6))).leituras.length===64,'reload');check(!P.guardar(X,{...q,raios:[]}), 'invalid');
let seed=17;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<1000;i++){const d=.6+rnd()*2,rect={...wall,z:-(d+.25),d:.5,w:.5+rnd(),rot:0};const r=P.raioPeca(rect,{x:0,y:1,z:0},{x:0,z:-1},3);check(Math.abs(r-d)<1e-8,'analytic ray');}

{const p={id:'a',nome:'Teste',x:0,z:0,y:0,w:1,h:1,d:1,origem:{rule:{action:'creature',solid:false,damage:5},creature:{disposition:'hostile'}}},X={competencias:{integridade:100}},s=C.iniciarEncontros({id:'m',pecas:[p]});for(let i=0;i<10;i++){C.atualizarEncontros(X,s,{x:0,z:0,y:0},.1);C.atualizarEncontros(X,s,{x:999,z:0,y:0},.1);}check(X.competencias.integridade===95,'fractional exposure across repeated contacts');}
