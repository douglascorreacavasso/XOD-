import assert from 'node:assert/strict';
import * as R from '../web/regras_jogo.js';
const mk=()=>({estagio:'crianca',forma:'pipoquinha',geracao:1,n:{energia:80,alegria:70},economia:{moedas:150,trabalhos:0,qualidade:0},inventarioComida:{bateria:1},vocabulario:['oi'],vida:{erros:3},competencias:{integridade:100}});
const outcomes={},stages=['ovo','bebe','crianca','jovem','adulto','mestre','lenda'];let decisions=0;
for(let estagio of stages)for(let energia of [0,11,12,50,100])for(let alegria of [0,50,100])for(let aprendeu of [0,2,3,12])for(let context of ['normal','dormindo','hibernando','descanso'])for(let i=0;i<=100;i++){
const x=mk();Object.assign(x,{estagio,apontar:{foi:aprendeu}});x.n={energia,alegria};if(context==='descanso')x.descanso={ate:Date.now()+600000};else if(context!=='normal')x[context]=true;
const old=JSON.stringify(x),r=R.decidirApontar(x,i/100);assert.equal(JSON.stringify(x),old);assert.ok(r.motivo);decisions++;outcomes[r.acao]=(outcomes[r.acao]||0)+1;
if(estagio==='ovo')assert.equal(r.acao,'nao_consegue');else if(context==='dormindo'||context==='hibernando')assert.equal(r.acao,'ignora');else if(context==='descanso'||energia<12)assert.equal(r.acao,'recusa');
}
for(const o of ['nao_consegue','ignora','recusa','nao_entende','hesita','vai'])assert.ok(outcomes[o]);
let x=mk();assert.equal(R.comerSeEncostou(x,'bateria',10,false).ok,false);assert.equal(x.n.energia,80);assert.equal(R.comerSeEncostou(x,'bateria',10,true).ok,true);assert.equal(x.n.energia,90);
assert.equal(R.usarPrimeiraViagem(x),true);assert.equal(R.usarPrimeiraViagem(x),false);let saldo=x.economia.moedas;assert.equal(R.pagarEntrada(x,{preco:saldo+1}).ok,false);assert.equal(x.economia.moedas,saldo);
let a=R.concluirTrabalho(x,{chave:'s1',N:4,total:4}),b=R.concluirTrabalho(x,{chave:'s1',N:4,total:4});assert.ok(a.ganho>0&&b.ganho===0&&b.repetido);
x.inventarioComida={bateria:3,fruta:2};x.sessaoMundo={itens:{fruta:2}};const forma=x.forma,vida=JSON.stringify(x.vida),vocab=JSON.stringify(x.vocabulario);R.morrerEReiniciar(x,'queda',1000);assert.equal(x.forma,forma);assert.equal(JSON.stringify(x.vida),vida);assert.equal(JSON.stringify(x.vocabulario),vocab);assert.equal(x.inventarioComida.fruta,undefined);assert.equal(x.inventarioComida.bateria,3);assert.ok(R.descansando(x,1001));assert.ok(R.encerrarDescanso(x,x.descanso.ate));assert.ok(x.competencias.integridade>=70);
const old=JSON.stringify(x);assert.equal(R.resetTotal(x,mk,{confirmou1:false,palavra:'APAGAR'}).ok,false);assert.equal(R.resetTotal(x,mk,{confirmou1:true,palavra:'não'}).ok,false);assert.equal(JSON.stringify(x),old);const reset=R.resetTotal(x,mk,{confirmou1:true,palavra:'APAGAR'});assert.ok(reset.ok&&reset.X.geracao===2&&reset.X.economia.moedas===150);
// Contraprovas documentais: regras existentes ainda permitem replay sem chave e após truncamento.
let y=mk();let r1=R.concluirTrabalho(y,{chave:'',N:4,total:4}),r2=R.concluirTrabalho(y,{chave:'',N:4,total:4});const replaySemChave=r1.ganho>0&&r2.ganho>0;
y=mk();for(let i=0;i<=300;i++){y.n.energia=100;R.concluirTrabalho(y,{chave:'pedido'+i,N:4,total:4})}y.n.energia=100;const replayApos300=R.concluirTrabalho(y,{chave:'pedido0',N:4,total:4}).ganho>0;
console.log(JSON.stringify({decisions,outcomes,regressions:'pass',knownIssues:{replaySemChave,replayApos300}},null,2));
