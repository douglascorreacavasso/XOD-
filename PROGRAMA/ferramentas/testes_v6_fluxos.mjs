import assert from 'node:assert/strict';import fs from 'node:fs';import * as F from '../web/fluxo_v6.js';
const reg=JSON.parse(fs.readFileSync(new URL('../../DOCUMENTACAO/registro_cenarios_v6.json',import.meta.url),'utf8'));
assert.equal(reg.cenarios.length,770);assert.equal(reg.documentos.length,413);assert.equal(reg.cenarios.filter(o=>o.divergencia).length,392);
for(const r of reg.cenarios){assert.ok(F.contratoValido(r));let st=F.iniciar(r);const go=e=>{const t=F.transicao(r,st,e);assert.ok(t.ok,r.id+' '+e.tipo);st=t.estado;};
 assert.equal(F.transicao(r,st,{tipo:'ENTRAR'}).ok,false);go({tipo:'ENTRAR',posicaoValidada:true});go({tipo:'OBSERVAR',evidencia:true});
 if(r.acoes.length){go({tipo:'ESCOLHER',acao:r.acoes[0].id});assert.equal(F.transicao(r,st,{tipo:'RESULTADO',sucesso:true}).ok,false);go({tipo:'RESULTADO',sucesso:false,evidencia:true});go({tipo:'AVALIAR'});go({tipo:'ESCOLHER',acao:r.acoes[0].id});go({tipo:'RESULTADO',sucesso:true,evidencia:true});go({tipo:'AVALIAR'});}
 go({tipo:'RETORNAR'});assert.equal(F.transicao(r,st,{tipo:'CHEGAR_PORTA'}).ok,false);go({tipo:'CHEGAR_PORTA',chegadaFisica:true});go({tipo:'SALVAR',persistido:true});assert.equal(st.fase,'SALVO');assert.equal(st.retorno,'FISICO');assert.equal(F.transicao(r,F.iniciar(r),{tipo:'RECUPERAR',confirmado:true}).estado.retorno,'EMERGENCIA');}
console.log('V6 contratos: testes concluídos');
