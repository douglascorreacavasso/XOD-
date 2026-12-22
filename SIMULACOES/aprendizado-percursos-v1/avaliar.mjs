import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { LaboratorioPercursos, experiencia } from './politica.mjs';
const raw=fs.readFileSync(new URL('../percursos_studio.json',import.meta.url));
const rows=JSON.parse(raw).resultados.filter(r=>experiencia(r));
assert.equal(rows.length,60);
assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
const base=new LaboratorioPercursos();
assert.equal(base.observar(rows[0]),false);
assert.equal(base.recomendar(rows[0]).acao,'inativo');
assert.deepEqual(base.exportar().episodios,[]);
const empty=new LaboratorioPercursos({optIn:true});
assert.equal(empty.recomendar({}).acao,'revisar-relatorio');
assert.equal(empty.observar({...rows[0],id:'texto privado'}),false);
const train=rows.filter(r=>Number(r.id.slice(1))<42),hold=rows.filter(r=>!train.includes(r));
const unique=new Set(train.map(r=>r.id));assert.ok(hold.every(r=>!unique.has(r.id)));
const oracle=r=>Number(r.objetosDeRegra.alcancaveisComPulo>r.objetosDeRegra.alcancaveisAndando);
const falha=r=>r.objetosDeRegra.alcancaveisAndando<r.objetosDeRegra.total;
const limitada=train.filter(falha);
const media=(limitada.filter(oracle).length+1)/(limitada.length+2);
const met=pred=>{
 let brier=0,acertos=0,falsosNegativos=0;
 for(const r of hold){const y=oracle(r),p=pred(r);brier+=(p-y)**2;acertos+=(p>=.5)===!!y;falsosNegativos+=y===1&&p<.5;}
 return {brier:brier/hold.length,acertos,falsosNegativos};
};
const referencia={regraEstrutural:met(r=>falha(r)?1:0),priorTreinoLaplace:met(r=>falha(r)?media:0)};
function permutar(xs,seed){
 const a=xs.slice();let s=seed>>>0;
 for(let i=a.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
const seeds=[5,27,89,341,2049];
const execucoes=seeds.map(seed=>{
 const l=new LaboratorioPercursos({optIn:true}),w=l.pesos;permutar(train,seed).forEach(r=>assert.ok(l.observar(r)));
 assert.notDeepEqual(w,l.pesos);assert.ok(l.pesos.every(p=>Math.abs(p)<=2));
 const estado=l.exportar();assert.equal(estado.episodios.length,42);assert.ok(estado.episodios.every(e=>unique.has(e.mundo)));
 assert.ok(estado.grafo.length);assert.equal(l.observar(train[0]),false);
 const metricas=met(r=>l.probabilidade(experiencia(r).contexto));assert.deepEqual(l.exportar(),estado);
 return {seed,metricas,pesos:estado.pesos,grafo:estado.grafo};
});
const resultado={origem:'SIMULACOES/percursos_studio.json',sha256:createHash('sha256').update(raw).digest('hex'),grupoTreino:train.map(r=>r.id),grupoHoldout:hold.map(r=>r.id),holdoutPositivos:hold.filter(oracle).length,seedsTreino:seeds,
  baselines:referencia,execucoes,decisao:'laboratorio-opt-in-sem-promocao'};
if(process.argv.includes('--verificar')){
 const salvo=JSON.parse(fs.readFileSync(new URL('./resultado.json',import.meta.url)));
 assert.deepEqual(resultado,salvo);
}
console.log(JSON.stringify(resultado,null,2));
