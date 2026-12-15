import assert from 'node:assert/strict';
import * as R from '../web/regras_jogo.js';
import * as MV from '../web/manutencao_v6.js';
import * as D from '../web/studio_dados.js';
const st={economia:{moedas:150}};R.garantirPecas(st,'rodas');st.desgaste.pecas.roda=0;
const ctx={mundoId:MV.MUNDO_MANUTENCAO,estacaoId:MV.ESTACAO_MANUTENCAO.id,x:0,z:.7};
assert.equal(R.consertarPeca(st,'roda',60).ok,false);assert.equal(st.economia.moedas,150);
assert.equal(R.consertarPeca(st,'roda',60,{...ctx,x:9}).ok,false);
assert.equal(R.consertarPeca(st,'roda',60,{...ctx,mundoId:'outro'}).ok,false);
R.garantirPecas(st,'pernas');assert.equal(R.consertarPeca(st,'roda',60,ctx).ok,false);
R.garantirPecas(st,'rodas');assert.equal(R.eficienciaDaLocomocao(st,'rodas'),0);
assert.equal(R.consertarPeca(st,'roda',60,ctx).ok,true);assert.equal(st.economia.moedas,114);assert.equal(st.desgaste.pecas.roda,100);
assert.equal(R.consertarPeca(st,'roda',60,ctx).ok,false);
for(const socorro of [false,true]){const v=D.validarMundo(MV.mundoManutencao({socorro}));assert.ok(v.ok);assert.equal(v.mundo.entradaMoedas,0);const caixas=D.caixasDoMundo(v.mundo);for(let i=0;i<=100;i++){const z=v.mundo.spawn.z+(.7-v.mundo.spawn.z)*i/100;assert.equal(D.bloqueia(caixas,0,z*D.ESCALA,0),false);}assert.equal(D.bloqueia(caixas,0,(v.mundo.spawn.z-1)*D.ESCALA,0),false);}
console.log('V6 manutenção: testes concluídos');
