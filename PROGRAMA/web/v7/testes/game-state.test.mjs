import {test} from 'node:test';import assert from 'node:assert/strict';
import {novoXodo,validar} from '../../xodo.js';
import * as R from '../../regras_jogo.js';
import {snapshotGame,isGameSave} from '../game-save.mjs';
import {exportBackup,importBackup} from '../save.mjs';
test('estado real do jogo preserva mundo, corpo, economia e conhecimento no backup',async()=>{
 const X=validar(novoXodo('Douglas'));X.economia.moedas=233;X.mundosV6.mundos['m1']={nivelConfirmado:31,coletados:['p1']};X.livros.conhecimento={natureza:14};
 const state=snapshotGame(X),restore=await importBackup(await exportBackup(state,12),isGameSave);assert.deepEqual(restore,state);const boot=validar(restore);assert.equal(boot.economia.moedas,233);assert.equal(boot.mundosV6.mundos.m1.nivelConfirmado,31);assert.equal(boot.livros.conhecimento.natureza,14);
});
test('200 interrupções simuladas, regras reais do portal e roundtrip SHA256',async()=>{
 for(let i=0;i<200;i++){const X=novoXodo('Teste');X.economia.moedas=150;const entradaId=R.novaEntrada(X);assert.ok(R.pagarEntrada(X,{entradaId,preco:50}).ok);if(i%2)R.finalizarEntrada(X,entradaId,true);
  const raw=await importBackup(await exportBackup(snapshotGame(X)),isGameSave);const boot=validar(raw);assert.equal(boot.economia.moedas,i%2?100:150);assert.equal(boot.portal.estornoPendente,null);assert.equal(validar(boot).economia.moedas,boot.economia.moedas);assert.ok(!R.pagarEntrada(boot,{entradaId,preco:50}).ok);
 }
});
