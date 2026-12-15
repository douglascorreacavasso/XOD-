import assert from 'node:assert/strict';import * as D from '../web/studio_dados.js';import * as R from '../web/rota_estatica_v6.js';const check=(c,m)=>assert.ok(c,m);
const world={objects:[{id:'wall',type:'box',x:0,y:0,z:0,w:.5,h:4,d:5}]},cs=D.caixasDoMundo(D.validarMundo(world).mundo),a={x:-150,z:0},b={x:150,z:0};
check(!R.segmentoLivre(cs,a,b,0,300),'wall');const r=R.rotaEstatica(cs,a,b,0,300);check(r&&r.length>1,'detour');let p=a;for(const q of r){check(R.segmentoLivre(cs,p,q,0,300),'validated segment');p=q;}
check(R.rotaEstatica(cs,a,b,0,160)!==null,'narrow around');
const wall=D.caixasDoMundo(D.validarMundo({objects:[{id:'wall',type:'box',x:0,y:0,z:0,w:.5,h:4,d:40}]}).mundo);
check(R.rotaEstatica(wall,a,b,0,300)===null,'sealed');check(R.rotaEstatica(cs,a,{x:0,z:0},0,300)===null,'invalid destination');
