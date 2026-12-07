// minerador.js — tira REGRAS, FÓRMULAS e RECEITAS das atividades do XODÓ e devolve nós do contrato GEP V1 (tipos 'regra' e 'receita').
// Escrito pelo Claude em 18/11/2026 (infraestrutura), a pedido do doug: tudo fica no grafo do próprio programa (E:\NERAEL_GEP\xodo.gep.sqlite)
// para entrar de uma vez no Nerael depois. O conteúdo vem do uso real (cuidados, treinos, batalhas, evoluções); o código é infraestrutura.
const num = (v) => (Number.isFinite(+v) ? +(+v).toFixed(2) : 0);
const nome = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_]+/g, '_').slice(0, 80);

// receita de evolução: com quais contadores o bichinho chegou nesta forma (o "como criar" essa forma)
export function receitaEvolucao(de, para, c, v) {
  const rec = { erros: c.erros, treinos: c.treinos, batalhas: c.batalhas, vitorias: c.vitorias, carinhos: c.carinhos, conversas: c.conversas, palavras: c.palavras };
  return [{ nome: `receita_evolucao_${nome(de)}_para_${nome(para)}`, tipo: 'receita', camada: 'receitas',
    texto: `Receita: para ir de ${de} a ${para}, contadores do estágio = ${JSON.stringify(rec)}; vida = ${JSON.stringify({ erros: v.erros, treinos: v.treinos, vitorias: v.vitorias, conversas: v.conversas, carinhos: v.carinhos, dias: v.diasCuidados })}` }];
}
// fórmula/regra da batalha: força, rival e resultado observados (a fórmula do jogo + o ponto medido)
export function regraBatalha(x, r) {
  const forca = 30 + x.c.treinos * 4 + x.vida.treinos * 0.5 + x.n.disciplina * 0.3 + x.n.saude * 0.2 - Math.max(0, x.n.peso - 50) * 0.5;
  return [{ nome: `regra_batalha_${nome(x.estagio)}_${r && r.evento === 'vitoria' ? 'venceu' : 'perdeu'}`, tipo: 'regra', camada: 'regras',
    texto: `Fórmula: força = 30 + treinos*4 + treinos_vida*0.5 + disciplina*0.3 + saúde*0.2 − max(0, peso−50)*0.5; vence se força + sorteio(0..25) > rival. Medido agora: força ${num(forca)}, estágio ${x.estagio}, resultado ${r && r.evento === 'vitoria' ? 'venceu' : 'perdeu'}.` }];
}
// regra de treino: acerto na zona de força (60–80%) dá disciplina e vitória de treino
export function regraTreino(posF, r) {
  const dentro = posF >= 60 && posF <= 80;
  return [{ nome: `regra_treino_${dentro ? 'zona_certa' : 'fora_da_zona'}`, tipo: 'regra', camada: 'regras',
    texto: `Regra: parar o medidor entre 60% e 80% conta como treino perfeito (+5 disciplina). Medido: parou em ${num(posF)}% → ${dentro ? 'perfeito' : 'treino comum'}${r && r.texto ? '; fala: ' + r.texto : ''}` }];
}
// regra de cuidado: qual cuidado resolveu qual necessidade (pares alerta → cuidado que funcionou)
export function regraCuidado(alerta, cuidado, ok) {
  return [{ nome: `regra_cuidado_${nome(alerta || 'nenhum')}_${nome(cuidado)}_${ok ? 'resolveu' : 'recusou'}`, tipo: 'regra', camada: 'regras',
    texto: `Regra observada: quando o alerta é "${alerta || 'nenhum'}", o cuidado "${cuidado}" ${ok ? 'foi aceito' : 'foi recusado'}.` }];
}
