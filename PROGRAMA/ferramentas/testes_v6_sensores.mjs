import assert from 'node:assert/strict';import * as S from '../web/sensores_v6.js';const check=(c,m)=>assert.ok(c,m);
const p=(id,n,x,y,fr)=>({id,tipo:'slab',nome:n,x,y,z:0,w:2,h:.05,d:2,rot:0,origem:{friction:fr}});
const a=p('g','Gelo',0,0,.08),b=p('l','Lama',3,0,.97),t=p('t','Areia',0,3,.8);
check(S.detectarApoio([a,b,t],0,0,0,'grass').terreno==='gelo','not ceiling');
check(S.detectarApoio([a,b,t],120,0,0,'grass').terreno==='lama','local');
check(S.detectarApoio([a,b,t],500,0,0,'grass')===null,'no support');
const map=new Map(),X={};for(let i=0;i<1000;i++){const s=i%2?a:b,q=S.detectarApoio([s],s.x*40,0,0,'grass');S.registrarTrecho(map,q.terreno,.1,.2,q);}
check(map.size===2,'split');for(const q of map.values())S.guardarObservacao(X,q);
check(Math.abs(X.sensoresV6.apoio.gelo.distancia-100)<1e-6,'distance');
check(Math.abs(X.sensoresV6.apoio.lama.friccaoSoma/X.sensoresV6.apoio.lama.friccaoSegundos-.97)<1e-6,'friction');
S.registrarTrecho(map,'terra',1,0,null);check(map.size===2,'idle');
check(S.estadoSensores(JSON.parse(JSON.stringify(X.sensoresV6))).apoio.gelo.distancia===X.sensoresV6.apoio.gelo.distancia,'persist');
console.log('V6 sensores: OK');
