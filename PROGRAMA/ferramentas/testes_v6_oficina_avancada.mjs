import assert from 'node:assert/strict';import * as M from '../web/manutencao_v6.js';const check=(c,m)=>assert.ok(c,m);
const ctx={mundoId:'M-MANUTENCAO',estacaoId:'bancada-v6',x:0,z:.7};
for(const tipo of Object.keys(M.PRECOS))for(const modo of ['reparo','troca'])for(const vida of [0,1,25,75,99.5]){
 const X={economia:{moedas:1000},desgaste:{ativas:[tipo],pecas:{[tipo]:vida}}};
 const op=(a,c=ctx,n=31)=>M.operarOficina(X,a,tipo,c,n);
 check(!op('diagnosticar',ctx,30).ok,'level');check(!op('diagnosticar',{...ctx,x:100}).ok,'distance');check(!op('testar').ok,'no skip');
 if(modo==='troca')check(op('comprar').ok,'stock');
 const saldo=X.economia.moedas;
 check(op('diagnosticar').ok&&M.emServico(X),'diagnosis');
 check(!op('testar').ok,'no skip');
 check(op('desmontar').ok,'disassembly');check(!op('comprar').ok,'lock');
 check(op(modo).ok,'assemble');check(X.desgaste.pecas[tipo]===vida&&X.economia.moedas===saldo,'atomic');
 const copy=JSON.parse(JSON.stringify(X));copy.oficinaV6=M.estadoOficina(copy.oficinaV6,{restaurando:true});check(!M.emServico(copy)&&copy.desgaste.pecas[tipo]===vida,'restart rollback');
 check(op('testar').ok&&X.desgaste.pecas[tipo]===100,'commit');check(!op('testar').ok,'replay');
 check(X.economia.moedas===saldo-(modo==='reparo'?Math.ceil(M.PRECOS[tipo]*.6*(100-vida)/100):0),'payment');check((X.oficinaV6.estoque[tipo]||0)===0,'stock consumed');check(X.oficinaV6.historico.length===1,'history');
}
const X={economia:{moedas:0},desgaste:{ativas:['roda'],pecas:{roda:0}}};const op=a=>M.operarOficina(X,a,'roda',ctx,31);
check(op('diagnosticar').ok&&op('desmontar').ok,'broken');check(!op('troca').ok&&!op('reparo').ok,'resources');check(op('cancelar').ok&&X.desgaste.pecas.roda===0,'cancel');
console.log('Oficina avançada V6: OK');
