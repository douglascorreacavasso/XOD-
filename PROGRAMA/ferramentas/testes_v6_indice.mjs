import assert from 'node:assert/strict';import * as D from '../web/studio_dados.js';
let seed=7123;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rect=D.caixasDoMundo(D.validarMundo({objects:[{id:'r',type:'box',x:0,y:0,z:0,w:8,h:3,d:.5,rot:45}]}).mundo);
assert.ok(D.bloqueia(rect,95,-95,0,{raio:10}));assert.equal(D.bloqueia(rect,95,95,0,{raio:10}),false);
const objects=Array.from({length:600},(_,i)=>({id:'p'+i,type:'box',x:rnd()*60-30,z:rnd()*60-30,y:rnd()*5,w:.1+rnd()*6,h:.2+rnd()*3,d:.1+rnd()*6,rot:rnd()*360}));
const caixas=D.caixasDoMundo(D.validarMundo({objects}).mundo);
for(let i=0;i<10000;i++){const x=rnd()*2400-1200,z=rnd()*2400-1200,y=rnd()*200,op={raio:10+rnd()*50};assert.equal(D.bloqueia(caixas,x,z,y,op),D.bloqueiaBruto(caixas,x,z,y,op));}
console.log('V6 índice de colisão: OK');
