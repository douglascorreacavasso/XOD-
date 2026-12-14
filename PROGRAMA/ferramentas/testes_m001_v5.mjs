import assert from 'node:assert/strict';
import * as M from '../web/m001_v5.js';
import { validarMundo, caixasDoMundo, bloqueia, ESCALA } from '../web/studio_dados.js';
import { MARCOS, MUNDOS_DOCUMENTADOS } from '../web/catalogo_ed63.js';
const v=validarMundo(M.mundoM001());assert.ok(v.ok);
assert.equal(M.coletores().length,6);
for(const b of M.coletores())assert.ok(Math.abs(b.x-M.ESTEIRAS[b.lane])+b.w/2<=1.13);
for(const lane of [0,1]){const bins=M.coletores().filter(b=>b.lane===lane).sort((a,b)=>a.x-b.x);for(let i=1;i<bins.length;i++)assert.ok(bins[i-1].x+bins[i-1].w/2<bins[i].x-bins[i].w/2)}
assert.equal(M.TORAS.length,18);assert.ok(M.TORAS[0][3]<1.2&&M.TORAS[10][3]<1.2);
assert.equal(MUNDOS_DOCUMENTADOS.length,413);MUNDOS_DOCUMENTADOS.forEach((v,i)=>assert.equal(v.id,'M'+String(i+1).padStart(3,'0')));
assert.equal(MARCOS.length,121);MARCOS.forEach((v,i)=>assert.equal(v.n,i));
const caixas=caixasDoMundo(v.mundo),spawn=[v.mundo.spawn.x*ESCALA,v.mundo.spawn.z*ESCALA],posto=M.posto.map(x=>x*ESCALA),ob=(x,z)=>bloqueia(caixas,x,z,0);
for(const [a,b] of [[spawn,posto],[posto,[spawn[0],spawn[1]-40]]]){const rota=M.rotaM001(a,b,ESCALA,ob);assert.ok(rota);let p=a;for(const q of rota){for(let j=0;j<=1000;j++){let t=j/1000;assert.equal(ob(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t),false)}p=q}}
const x={n:{energia:100000},economia:{moedas:150}};
for(let i=0;i<10000;i++){let d=M.corPeca(i),win=i%5!==0,old=x.economia.moedas,r=M.concluirRodada(x,i,win?d:(d+1)%3,true);assert.ok(r.ok);assert.equal(r.ganho,win?(r.robo===M.corPeca(i,1)?2:1):0);assert.equal(x.economia.moedas,old+r.ganho);assert.equal(M.concluirRodada(x,i,d,true).ok,false)}
assert.equal(M.arvoreFerramentas(120,{},true).flatMap(f=>f.ids).join(),'cuidar');
console.log('M001: 10.000 rodadas, duplicidade, coletores, rotas, catálogo e árvore aprovados.');
