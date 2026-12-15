import assert from 'node:assert/strict';
import * as R from '../web/regras_jogo.js';
import { validarMundo } from '../web/studio_dados.js';
const st={economia:{moedas:150},n:{energia:100}};
assert.equal(R.concluirTrabalho(st,{N:10,total:10}).ok,false);
for(let i=0;i<1000;i++){st.n.energia=100;assert.equal(R.concluirTrabalho(st,{chave:'pedido'+i,N:10,total:10}).ganho,10);}
st.n.energia=100;const saldo=st.economia.moedas;assert.equal(R.concluirTrabalho(st,{chave:'pedido0',N:10,total:10}).ganho,0);assert.equal(st.economia.moedas,saldo);assert.equal(st.economia.pagos.length,1000);
R.garantirPecas(st,'rodas');R.garantirPecas(st,'pernas');R.desgastarTrecho(st,{minutos:10,nivel:31});assert.equal(st.desgaste.pecas.roda,100);assert.ok(st.desgaste.pecas.perna<100);
const obj={id:'p',w:1,h:2,d:3,friction:.4,texture:'t',rule:{a:1},economy:{coins:3},knowledge:['x'],motion:{period:2},availability:{level:5},creature:{hp:2}};
const world={id:'teste',objects:[obj],portal:{spawn:{x:1}},worldRules:{entryCoins:2},regions:[{id:'z'}]};const v=validarMundo(world);assert.ok(v.ok);assert.deepEqual(v.mundo.pecas[0].origem,obj);assert.deepEqual(v.mundo.metadados.regions,world.regions);obj.rule.a=9;assert.equal(v.mundo.pecas[0].origem.rule.a,1);
console.log('V6 P0: testes unitários concluídos');
