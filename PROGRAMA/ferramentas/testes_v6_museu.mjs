import assert from 'node:assert/strict';
import * as M from '../web/museu_v6.js';import * as D from '../web/studio_dados.js';
let X={n:{energia:100},museuV6:null};
assert.equal(M.liberadas(null,100).length,1);assert.equal(M.liberadas(null,0).length,0);
for(const [i,e] of M.ESTACOES.entries()){
 const w=M.mundoMuseu(X.museuV6,100),v=D.validarMundo(w);assert.ok(v.ok);assert.equal(w.stations.length,i+1);
 const c={nivel:100,mundoId:M.MUSEU,presentes:w.stations.map(q=>q.id),x:e.x,z:e.z};
 assert.equal(M.experiencia(X,e.id,0,{...c,x:0,z:12}).ok,false);assert.equal(M.inferir(X,e.id,0,c).ok,false);
 assert.ok(M.experiencia(X,e.id,0,c).ok);assert.ok(M.experiencia(X,e.id,1,c).ok);
 const right=e.medidas[0]>e.medidas[1]?0:1;
 assert.equal(M.inferir(X,e.id,1-right,c).acerto,false);assert.equal(M.inferir(X,e.id,right,c).novo,true);assert.equal(M.inferir(X,e.id,right,c).novo,false);
 assert.ok(M.estadoMuseu(JSON.parse(JSON.stringify(X.museuV6))).registros[e.id].concluido);
 const boxes=D.caixasDoMundo(v.mundo);for(let j=0;j<=100;j++){assert.equal(D.bloqueia(boxes,0,(12+(e.z-12)*j/100)*D.ESCALA,0),false);assert.equal(D.bloqueia(boxes,e.x*j/100*D.ESCALA,e.z*D.ESCALA,0),false);}
}
assert.equal(X.n.energia,50);assert.equal(M.liberadas(X.museuV6,100).length,10);console.log('V6 museu: testes concluídos');
