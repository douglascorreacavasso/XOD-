import assert from 'node:assert/strict';
import * as C from '../web/ambiente_v6.js';
for(let i=0;i<=100;i++)assert.equal(C.camadaNivel(i),[0,1,9,31,63].filter(k=>i>=k).length-1);
let st=C.normalizarAmbiente(null);assert.equal(C.atualizarCamada(st,63),4);assert.equal(C.atualizarCamada(st,9),4);assert.equal(C.atualizarCamada(st,0),0);
const ctx={pos:{x:0,z:0},saida:{x:100,z:0},limites:{xmin:-100,xmax:100,zmin:-100,zmax:100},raio:10};
assert.equal(C.ativarMovel(st,{id:'p',x:0,z:0,r:5},[],ctx).ok,false);
assert.equal(C.ativarMovel(st,{id:'a',x:40,z:40,r:10},[],ctx).ok,true);
assert.equal(C.ativarMovel(st,{id:'b',x:40,z:42,r:10},[{id:'a',x:40,z:40,r:10}],ctx).ok,false);
assert.equal(C.ativarMovel(st,{id:'wall',x:100,z:0,r:20},[],ctx).ok,false);
assert.equal(C.rotaLivre(ctx.pos,ctx.saida,[{id:'obst',x:50,z:0,r:15}],ctx.limites,{raio:10}),true);
st.objetos.a={x:40,y:1,z:40,vida:70,quebrado:false};const restored=C.normalizarAmbiente(JSON.parse(JSON.stringify(st)));assert.equal(restored.objetos.a.vida,70);assert.ok(restored.ativos.includes('a'));assert.equal(restored.camada,4);
for(let i=0;i<300;i++){let s=C.normalizarAmbiente(null);assert.equal(C.ativarMovel(s,{id:'x',x:0,z:0,r:5+i%20},[],ctx).ok,false);assert.equal(s.ativos.length,0);}
console.log('V6 ambiente: testes concluídos');
