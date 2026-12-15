import assert from 'node:assert/strict';import * as F from '../web/fisica_vertical_v6.js';import * as D from '../web/studio_dados.js';const check=(c,m)=>assert.ok(c,m);
const pecas=D.validarMundo(F.mundoLaboratorio()).mundo.pecas;
const inicial={x:-200,z:0,y:0};let count=0;
for(const loco of ['pernas','rodas','esteira']){
 const p=F.perfil(loco);
 let s=inicial;
 for(let x=-198;x<=160;x+=2){const r=F.passoSolo(pecas,s,{x,z:0},p);check(r.ok,'rampa '+loco+' '+x+' '+r.motivo);s=r.estado;check(s.y>=0&&s.y<=48.0001,'altura');}
 check(Math.abs(s.y-48)<1e-6,'patamar');
 let r=F.passoSolo(pecas,s,{x:280,z:0},p);
 check(r.ok===(loco!=='rodas'),'degrau '+loco);
 s=r.estado;
 if(loco!=='rodas')check(s.y===60,'altura degrau');
 r=F.passoSolo(pecas,s,{x:-200,z:0},p);check(r.ok&&Math.abs(r.estado.y)<1e-6,'retorno '+loco+' '+r.motivo);
}
const r=F.passoSolo(pecas,inicial,{x:-200,z:120},F.perfil('pernas'));check(!r.ok&&r.motivo==='OBSTACULO','barreira');
check(!F.passoSolo(pecas,{x:160,z:0,y:48},{x:160,z:160},F.perfil('pernas')).ok,'sem queda');
check(!F.passoSolo(pecas,inicial,{x:500,z:0},F.perfil('pernas')).ok,'limite');
check(!F.passoSolo(pecas,inicial,{x:0,z:0},F.perfil('voo')).ok,'unsupported');

console.log('V6 física vertical: OK');