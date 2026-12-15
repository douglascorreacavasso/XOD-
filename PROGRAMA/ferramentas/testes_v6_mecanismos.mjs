import assert from 'node:assert/strict';import * as M from '../web/mecanismos_v6.js';
const s=M.iniciarMecanismos(M.mundoMecanismos(),{subida:24});assert.ok(s.spawnFound);
for(let i=0;i<300;i++){M.atualizar(s,.025,{x:-3,z:0},1.5);if(s.actor.ground===M.ID)break;}assert.equal(s.actor.ground,M.ID);
for(let i=0;i<500;i++){M.atualizar(s,.025,null,1.5);assert.equal(s.actor.health,100);}
assert.ok(Math.abs(s.objects.find(o=>o.id===M.ID).x-3)<1e-5);
for(let i=0;i<150;i++)M.atualizar(s,.025,{x:6,z:0},1.5);assert.equal(s.actor.ground,'piso');assert.ok(s.actor.x>5.8);
for(let i=0;i<500;i++)M.atualizar(s,.025,null,1.5);assert.ok(Math.abs(s.objects.find(o=>o.id===M.ID).x+3)<1e-5);
const w=M.mundoMecanismos();w.objects.push({id:'obst',type:'box',x:0,y:0,z:0,w:.3,h:3,d:3,rot:0});const b=M.iniciarMecanismos(w,{subida:24});
for(let i=0;i<300;i++){M.atualizar(b,.025,{x:-3,z:0},1.5);if(b.actor.ground===M.ID)break;}
for(let i=0;i<500;i++)M.atualizar(b,.025,null,1.5);assert.ok(b.objects.find(o=>o.id===M.ID).x<-1.5);assert.equal(b.actor.health,100);
console.log('V6 mecanismos: OK');
