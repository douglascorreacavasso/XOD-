import assert from 'node:assert/strict';
import {FORMAS,ESTAGIOS,DURACAO_MIN,novoXodo,estadoEvolucao,evoluir,INTERESSES} from '../web/xodo.js';
const clone=x=>JSON.parse(JSON.stringify(x));
const baseline=(forma)=>{let x=novoXodo('Teste',0);x.forma=forma;x.estagio=FORMAS[forma].estagio;x.minutosEstagio=Number.isFinite(DURACAO_MIN[x.estagio])?DURACAO_MIN[x.estagio]:0;x.horaAtual=9;x.inicio={alimentou:true,acariciou:true};x.vida.diasCuidados=45;return x};
const cases=[
['neutro',x=>{}],['carinho',x=>{x.c.carinhos=100;x.vida.carinhos=300}],['treino',x=>{x.c.treinos=100;x.c.batalhas=3;x.c.vitorias=3;x.vida.treinos=100}],['conversa',x=>{x.c.conversas=100;x.c.palavras=40;x.vida.conversas=100}],
['tarde',x=>x.horaAtual=15],['noite',x=>x.horaAtual=22],['sem-cuidado',x=>x.c.erros=4],['derrotas',x=>x.c.batalhas=3],['criacao',x=>x.criados=10],['variado',x=>INTERESSES.forEach(k=>x.gosto[k]=25)],
...INTERESSES.map(k=>[k,x=>{x.gosto[k]=100;x.gostoE[k]=100}]),['maestra',x=>{x.gosto.musica=70;x.vida.carinhos=250}],
];
const edges=new Map(),blocked=new Map(),reachable=new Set(['capsula']);let checks=0;
for(const [id,f] of Object.entries(FORMAS))for(const [name,apply] of cases){let x=baseline(id);apply(x);let d=estadoEvolucao(x);let old=clone(x),r=evoluir(x,1);checks++;
if(!d.ok){assert.equal(r,null);assert.deepEqual(x,old);blocked.set(d.codigo,(blocked.get(d.codigo)||0)+1);continue;}
assert.equal(r.para,d.forma);assert.equal(ESTAGIOS.indexOf(x.estagio),ESTAGIOS.indexOf(f.estagio)+1);assert.equal(x.minutosEstagio,0);assert.deepEqual(x.vida,old.vida);assert.deepEqual(x.economia,old.economia);assert.equal(x.evolucoesAnteriores.at(-1).forma,id);
let key=id+'>'+d.forma;if(!edges.has(key))edges.set(key,{de:id,para:d.forma,testemunha:name});
}
for(let pass=0;pass<ESTAGIOS.length;pass++)for(const e of edges.values())if(reachable.has(e.de))reachable.add(e.para);
assert.equal(reachable.size,Object.keys(FORMAS).length,'forma sem testemunha alcançável');
const guards=[['capsula','incubacao',x=>x.inicio.alimentou=false],['capsula','incubacao',x=>x.inicio.acariciou=false],['capsula','tempo',x=>x.minutosEstagio=1],['faisca','hibernacao',x=>x.hibernando=true],['parafuso','batalhas',x=>x.c.batalhas=2],['guardiao','dias-cuidado',x=>x.vida.diasCuidados=44],['guardiao','limite-erros',x=>x.vida.erros=11],['lendario','lenda',()=>{}]];
for(const [forma,code,apply] of guards){let x=baseline(forma);apply(x);const old=clone(x);assert.equal(estadoEvolucao(x).codigo,code);assert.equal(evoluir(x),null);assert.deepEqual(x,old);checks++;}
let seed=0x50d0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};let forms=Object.keys(FORMAS),runs=10000,completed=0;
for(let i=0;i<runs;i++){let x=baseline(forms[Math.floor(rand()*forms.length)]);for(let k of Object.keys(x.c))x.c[k]=Math.floor(rand()*120);for(let k of Object.keys(x.vida))x.vida[k]=Math.floor(rand()*100);for(let k of INTERESSES){x.gosto[k]=Math.floor(rand()*100);x.gostoE[k]=Math.floor(rand()*100)}x.c.batalhas=Math.max(x.c.batalhas,x.c.vitorias);x.horaAtual=Math.floor(rand()*24);x.hibernando=rand()<.1;x.inicio.alimentou=rand()>.1;x.inicio.acariciou=rand()>.1;x.minutosEstagio*=rand()<.2?.5:1;
const old=clone(x),d=estadoEvolucao(x),r=evoluir(x,1);if(d.ok){assert.equal(r.para,d.forma);assert.equal(ESTAGIOS.indexOf(x.estagio),ESTAGIOS.indexOf(old.estagio)+1);assert.deepEqual(x.vida,old.vida);completed++;}else{assert.equal(r,null);assert.deepEqual(x,old)}}
const report={formas:forms.length,estagios:ESTAGIOS.length,formasAlcancaveis:reachable.size,arestas:[...edges.values()],casosDirigidos:checks,casosAleatorios:runs,transicoesAleatorias:completed,bloqueiosAleatorios:runs-completed,guardas:guards.map(([f,c])=>({forma:f,codigo:c})),blocked:Object.fromEntries(blocked)};
console.log(JSON.stringify(report,null,2));
