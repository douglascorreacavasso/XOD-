import assert from 'node:assert/strict';import * as AV from '../web/aprendizado_v6.js';import * as MU from '../web/museu_v6.js';import * as MV from '../web/manutencao_v6.js';const check=(c,m)=>assert.ok(c,m);
let X={n:{energia:100},museuV6:null};
for(const e of MU.ESTACOES){
 const c={mundoId:MU.MUSEU,nivel:100,presentes:MU.mundoMuseu(X.museuV6,100).stations.map(q=>q.id),x:e.x,z:e.z};
 let terminado=false;
 for(let i=0;i<8;i++){const p=AV.proximaAcao(X.aprendizadoV6,e.id);
  if(p.tipo==='experimento'){const r=MU.experiencia(X,e.id,p.acao,c);check(r.ok,'experiment');check(AV.observar(X,e.id,p.acao,r.medida),'memory');}
  else if(p.tipo==='hipotese'){const r=MU.inferir(X,e.id,p.acao,c);check(r.ok&&r.acerto&&r.novo,'inference');check(AV.feedback(X,e.id,p.acao,r.acerto),'feedback');terminado=true;break;}
 }
 check(terminado,'finish');X.aprendizadoV6=AV.estadoAprendizado(JSON.parse(JSON.stringify(X.aprendizadoV6)));check(X.aprendizadoV6.observacoes[e.id].acertos===1,'persist');
}
check(X.n.energia===50,'energy');
let T={};for(let i=0;i<8;i++){AV.observar(T,'empate',0,2);AV.observar(T,'empate',1,2);}check(AV.proximaAcao(T.aprendizadoV6,'empate').tipo==='incerto','tie');
for(let i=0;i<2;i++){AV.observar(T,'inversao',0,9);AV.observar(T,'inversao',1,1);}check(AV.proximaAcao(T.aprendizadoV6,'inversao').acao===0,'not answer key');AV.feedback(T,'inversao',0,false);check(AV.proximaAcao(T.aprendizadoV6,'inversao').tipo==='experimento','learn from wrong');
check(!AV.observar(T,'x',0,NaN),'invalid');check(!AV.observar(T,'__proto__',0,1),'invalid key');
let O={economia:{moedas:100},desgaste:{ativas:['roda'],pecas:{roda:20}}};const c={mundoId:'M-MANUTENCAO',estacaoId:'bancada-v6',x:0,z:.7};check(MV.operarOficina(O,'diagnosticar','roda',c,31).ok,'diagnosis');O.dormindo=true;check(MV.operarOficina(O,'cancelar','roda',{},0).ok&&!MV.emServico(O),'cancel sleeping');
console.log('Aprendizado V6: OK');
