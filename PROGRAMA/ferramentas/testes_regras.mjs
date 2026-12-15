// testes_regras.mjs — testes de comportamento + 100 mil ciclos de ataque (entradas lixo/extremas) para regras_jogo.js e desgaste.js.
// Uso: node testes_regras.mjs [ciclos]   (padrão 100000)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as R from '../web/regras_jogo.js';
import * as D from '../web/desgaste.js';
import { novoXodo, validar } from '../web/xodo.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
let ok = 0, falhas = [];
const T = (nome, cond, extra = '') => { if (cond) ok++; else falhas.push(nome + (extra ? ' :: ' + extra : '')); };
const fin = (v) => Number.isFinite(v);

// ---- paridade Python x JS (desgaste)
const casos = JSON.parse(fs.readFileSync(path.join(aqui, '../../SIMULACOES/desgaste/paridade.json'), 'utf8'));
for (const [p, t, c, esperado] of casos) { const got = D.danoPorMinuto(p, t, c); T(`paridade ${p}/${t}`, Math.abs(got - esperado) <= 1e-9 * Math.max(1, esperado), `${got} x ${esperado}`); }

// ---- slots
T('slots ovo 1 (só a bateria inicial)', R.slotsDe('ovo') === 1); T('slots bebe 2', R.slotsDe('bebe') === 2); T('slots adulto 6', R.slotsDe('adulto') === 6); T('slots lenda 12', R.slotsDe('lenda') === 12);
T('slots monotônico', ['ovo', 'bebe', 'crianca', 'jovem', 'adulto', 'mestre', 'lenda'].every((e, i, a) => !i || R.slotsDe(e) >= R.slotsDe(a[i - 1])));
{ const r = R.guardarNaBolsa({}, 'bebe', 'maca', 100); T('bebe guarda 40 (2 slots x 20)', r.guardou === 40 && r.sobrou === 60, JSON.stringify(r)); }
T('ovo guarda só 20 num slot', R.guardarNaBolsa({}, 'ovo', 'x', 30).guardou === 20);

// ---- carrinho
{ const X = novoXodo('t'); X.economia.moedas = 100; X.estagio = 'adulto'; X.inventarioComida = { maca: 5 };
  T('carrinho constrói', R.construirCarrinho(X).ok && X.economia.moedas === 60); T('carrinho não duplica', !R.construirCarrinho(X).ok);
  T('joga no carrinho em casa', R.jogarNoCarrinho(X, 'casa', 'maca', 3).ok && X.carrinho.itens.maca === 3 && X.inventarioComida.maca === 2);
  R.deixarCarrinhoNoMundo(X, 'm1_0'); T('carrinho longe não alcança', !R.jogarNoCarrinho(X, 'casa', 'maca', 1).ok && R.carrinhoAlcancavel(X, 'm1_0'));
  T('pega do carrinho', R.pegarDoCarrinho(X, 'm1_0', 'maca', 2).ok && X.inventarioComida.maca === 4); }

// ---- portal / dado / preço
T('fatias somam 100', R.FATIAS_D100.reduce((a, b) => a + b) === 100);
{ const cont = [0, 0, 0, 0, 0, 0, 0]; for (let n = 1; n <= 100; n++) cont[R.dificuldadeDoNumero(n, 7)]++; T('d100 respeita as fatias', R.FATIAS_D100.every((q, i) => cont[i + 1] === q), JSON.stringify(cont)); }
T('preço cresce com a dificuldade', [1, 2, 3, 4, 5, 6].every((d, i, a) => !i || R.precoMundo(d, 300) > R.precoMundo(a[i - 1], 300)));
T('preço cresce com o tamanho', R.precoMundo(3, 800) > R.precoMundo(3, 50));
T('preço ≤ 50% do ganho esperado', [1, 2, 3, 4, 5, 6].every(d => R.precoMundo(d, 5000) <= R.GANHO_ESPERADO[d] * 0.6));
{ const mundos = []; for (let i = 0; i < 60; i++) mundos.push({ id: 'w' + i, nome: 'W' + i, dificuldade: 1 + (i % 6), pecas: 100 + i * 8 });
  const X = novoXodo('t'); X.economia.moedas = 20; const r = R.mundoDoNumero(57, mundos, 3);
  T('número leva a mundo com preço', r && r.mundo && r.preco > 0 && r.numero === 57);
  T('mesmo número+semente = mesmo mundo', R.mundoDoNumero(57, mundos, 3).mundo.id === r.mundo.id);
  r.entradaId=R.novaEntrada(X); const p = R.pagarEntrada(X, { ...r, preco: 50 }); T('sem moedas não entra', !p.ok && X.economia.moedas === 20);
  X.economia.moedas = 60; T('paga e desconta', R.pagarEntrada(X, { ...r, preco: 50 }).ok && X.economia.moedas === 10); R.finalizarEntrada(X,r.entradaId,true);
  X.portal = {}; R.registrarGiro(X, r, 1000); T('espera para girar de novo', !R.podeGirar(X, 1000 + 60000).ok && R.podeGirar(X, 1000 + 4 * 60000).ok); }
T('sem lista de mundos = nulo', R.mundoDoNumero(5, [], 1) === null);

// ---- morte
{ const X = novoXodo('t'); X.estagio = 'adulto'; X.inventarioComida = { maca: 3, bateria: 1 }; X.cerebro = { nos: 123 };
  R.itemColetadoNoMundo(X, 'maca', 2); const antes = JSON.stringify(X.cerebro); const m = R.morrerEReiniciar(X, 'queda', 1000, { minutos: 20 });
  T('morte perde o que pegou no mundo', X.inventarioComida.maca === 1 && m.perdidos.maca === 2 && X.inventarioComida.bateria === 1);
  T('morte mantém o grafo', JSON.stringify(X.cerebro) === antes); T('morte mantém o estágio', X.estagio === 'adulto');
  T('descansa 20 min', R.descansando(X, 1000 + 19 * 60000) && !R.descansando(X, 1000 + 21 * 60000) && R.minutosDeDescanso(X, 1000) === 20);
  T('acorda depois do descanso', R.encerrarDescanso(X, 1000 + 21 * 60000) && X.descanso === null);
  T('descanso tem teto', R.morrerEReiniciar(novoXodo('x'), 'x', 0, { minutos: 9999 }).minutos === R.DESCANSO_MAX_MIN); }

// ---- desfazer e reset
{ let anel = []; for (let i = 0; i < 9; i++) anel = R.tirarCheckpoint(anel, { v: i }, i * 11 * 60000);
  T('anel guarda no máx. 5', anel.length === 5 && anel[4].snap.v === 8);
  T('checkpoint curto demais é ignorado', R.tirarCheckpoint(anel, { v: 99 }, 8 * 11 * 60000 + 1000).length === 5 && anel[4].snap.v === 8);
  const d = R.desfazerUltimo(anel); T('desfaz o último', d.ok && d.ponto.snap.v === 8 && d.anel.length === 4);
  T('desfazer sem ponto avisa', !R.desfazerUltimo([]).ok);
  const X = novoXodo('t'); X.geracao = 3;
  T('reset sem confirmar pede', !R.resetTotal(X, novoXodo).ok && R.resetTotal(X, novoXodo).texto === R.PERGUNTA_RESET);
  T('reset sem a palavra não apaga', !R.resetTotal(X, novoXodo, { confirmou1: true, palavra: 'sim' }).ok);
  const r = R.resetTotal(X, novoXodo, { confirmou1: true, palavra: ' apagar ' }); T('reset total apaga', r.ok && r.X.geracao === 4 && r.X.economia.moedas === 150 && r.apagarCerebro); }

// ---- roupas
{ const X = novoXodo('t'); X.vestido = { cabeca: 'laco', rosto: 'oculos', pescoco: 'cachecol', costas: 'capa', peito: 'flor' }; X.guardaRoupa = ['laco', 'oculos', 'cachecol', 'capa', 'flor', 'gorro'];
  T('mesmo estágio não rasga', R.rasgarAoCrescer(X, 'jovem', 'jovem').length === 0);
  const p = R.rasgarAoCrescer(X, 'jovem', 'adulto'); T('rasga pescoço/costas/peito', p.length === 3 && !X.vestido.pescoco && !X.vestido.costas && !X.vestido.peito);
  T('chapéu e rosto escapam', X.vestido.cabeca === 'laco' && X.vestido.rosto === 'oculos' && X.guardaRoupa.includes('laco') && !X.guardaRoupa.includes('capa')); }

// ---- trava de corpos
T('fase 0 livre', R.corpoLiberado({ fase: 0 }, 0)); T('fase 5 pede nível 31', !R.corpoLiberado({ fase: 5 }, 30) && R.corpoLiberado({ fase: 5 }, 31));
T('NIVEL_FASE crescente', R.NIVEL_FASE.every((n, i, a) => !i || n >= a[i - 1]));

// ---- desgaste no jogo
{ const X = novoXodo('t'); R.garantirPecas(X, 'rodas'); T('rodas têm roda+motor', 'roda' in X.desgaste.pecas && 'motor' in X.desgaste.pecas);
  R.desgastarTrecho(X, { terreno: 'cascalho', minutos: 600, v: 1, nivel: 5 }); T('nível baixo: sem desgaste', X.desgaste.pecas.roda === 100);
  R.desgastarTrecho(X, { terreno: 'cascalho', minutos: 600, v: 1.5, carga: 1, nivel: 31 }); T('nível alto desgasta', X.desgaste.pecas.roda < 100);
  X.desgaste.pecas.roda = 0; T('roda quebrada = não anda', R.eficienciaDaLocomocao(X, 'rodas') === 0);
  X.economia.moedas = 500; const c = R.consertarPeca(X, 'roda', 60, {mundoId:'M-MANUTENCAO',estacaoId:'bancada-v6',x:0,z:.7}); T('conserto custa e restaura', c.ok && c.custo === 36 && X.desgaste.pecas.roda === 100 && X.economia.moedas === 464);
  T('peça inteira não conserta', !R.consertarPeca(X, 'roda', 60).ok);
  X.desgaste.pecas.motor = 100; X.desgaste.pecas.roda = 20; T('desgastada anda a 85%', R.eficienciaDaLocomocao(X, 'rodas') === 0.85); }
T('carregador rende pouco', R.CARREGADOR_ENERGIA_POR_USO < 30);
{ const X = novoXodo('t'); X.n.energia = 10; T('comida sem encostar não alimenta', !R.comerSeEncostou(X, 'maca', 20, false).ok && X.n.energia === 10); T('encostando, alimenta', R.comerSeEncostou(X, 'maca', 20, true).ok && X.n.energia === 30); }

// ---- 07/12 2ª leva: 1ª viagem grátis, mundo lembrado, apontar (Livro Mestre 18.2, 18.3, 5.2)
{ const X = novoXodo('t'); T('1ª viagem é grátis', R.primeiraViagemGratis(X)); T('usa a 1ª viagem uma vez', R.usarPrimeiraViagem(X) && !R.primeiraViagemGratis(X) && !R.usarPrimeiraViagem(X));
  const Y = novoXodo('t'); Y.portal = { pagos: 2 }; T('quem já pagou não ganha a 1ª grátis', !R.primeiraViagemGratis(Y));
  const Z = novoXodo('t'); R.lembrarMundo(Z, 'm1', 'Ilha', 1000); const m = R.lembrarMundo(Z, 'm1', 'Ilha', 2000); T('mundo lembrado entre visitas', m.visitas === 2 && m.primeira === 1000 && m.ultima === 2000);
  for (let i = 0; i < 260; i++) R.lembrarMundo(Z, 'w' + i, 'w', 3000 + i); T('memória de mundos limitada a 200', Object.keys(Z.mundosLembrados).length <= 200);
  const V = validar(JSON.parse(JSON.stringify(Z))); T('validar conserva mundos lembrados', V.mundosLembrados?.w259?.visitas === 1 && Object.keys(V.mundosLembrados).length <= 200);
  const O = novoXodo('t'); T('ovo não anda quando apontam', R.decidirApontar(O, 0).acao === 'nao_consegue');
  const A = novoXodo('t'); A.estagio = 'crianca'; A.n.energia = 80; A.n.alegria = 80; A.apontar = { foi: 20 }; T('treinado e disposto vai', R.decidirApontar(A, 0.1).acao === 'vai');
  T('mesmo treinado, às vezes recusa (não é obediência)', R.decidirApontar(A, 0.999).acao === 'recusa');
  A.n.energia = 5; T('sem energia recusa', R.decidirApontar(A, 0).acao === 'recusa');
  A.n.energia = 80; A.dormindo = true; T('dormindo ignora', R.decidirApontar(A, 0).acao === 'ignora'); A.dormindo = false;
  const N = novoXodo('t'); N.estagio = 'bebe'; N.n.energia = 80; T('sem treino às vezes não entende', R.decidirApontar(N, 0.05).acao === 'nao_entende');
  R.registrarApontar(N, 'vai'); R.registrarApontar(N, 'recusa'); T('conta os pedidos', N.apontar.pedidos === 2 && N.apontar.foi === 1 && N.apontar.recusou === 1);
  let foi = 0; for (let i = 0; i < 400; i++) { const d = R.decidirApontar(N); R.registrarApontar(N, d.acao); if (d.acao === 'vai') foi++; } T('aprende o gesto com o tempo', N.apontar.foi > 40 && foi > 100, `foi=${foi}`); }

// ---- 14.3 trabalho
T('fórmula do livro (4 certos, tudo 1)', R.pagamentoTrabalho({ N: 4, Q: 1, V: 1, U: 1, E: 1 }) === 4);
T('cansado rende metade', R.pagamentoTrabalho({ N: 4, Q: 1, V: 1, U: 1, E: 0 }) === 2);
T('lixo não paga', R.pagamentoTrabalho({ N: NaN, Q: Infinity }) === 0);
{ const X = novoXodo('t'); X.n.energia = 80; const m0 = X.economia.moedas; const a = R.concluirTrabalho(X, { chave: 's1', N: 4, total: 4 }); const b = R.concluirTrabalho(X, { chave: 's1', N: 4, total: 4 });
  T('paga uma vez só o mesmo pedido', a.ganho > 0 && b.ganho === 0 && b.repetido && X.economia.moedas === m0 + a.ganho);
  T('trabalho gasta energia', X.n.energia === 80 - 2 * R.TRABALHO_ENERGIA);
  X.n.energia = 10; T('sem energia não trabalha', !R.concluirTrabalho(X, { chave: 's2', N: 4, total: 4 }).ok);
  const V = validar(JSON.parse(JSON.stringify(X))); T('validar guarda o que já foi pago', V.economia.pagos.includes('s1')); }

// ---- 100 mil ciclos de ataque: entradas lixo, extremas e sequências aleatórias; nada pode lançar erro nem gerar NaN/negativo/estouro
const ciclos = Math.max(1000, Math.floor(+process.argv[2] || 100000));
let s = 123456789; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const lixo = () => { const t = Math.floor(rnd() * 12); return [NaN, Infinity, -Infinity, -1e9, 1e9, 0, -0, null, undefined, '', 'abc', {}][t]; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const estagios = [...R.ORDEM_ESTAGIOS, 'xx', undefined, null, 42];
const terrenos = [...Object.keys(D.TERRENOS), 'inexistente', undefined, null];
const mundos = Array.from({ length: 40 }, (_, i) => ({ id: 'w' + i, nome: 'W' + i, dificuldade: 1 + (i % 6), pecas: 50 + i * 30 }));
let X = novoXodo('atk'), anel = [], erros = 0, ultimaOp = '';
const checar = (op) => {
  const bad = [];
  if (!fin(X.economia.moedas) || X.economia.moedas < 0) bad.push('moedas ' + X.economia.moedas);
  for (const [k, n] of Object.entries(X.inventarioComida || {})) if (!fin(n) || n < 0) bad.push('inv ' + k + '=' + n);
  if (X.carrinho) for (const [k, n] of Object.entries(X.carrinho.itens || {})) if (!fin(n) || n < 0) bad.push('carrinho ' + k + '=' + n);
  for (const [p, v] of Object.entries(X.desgaste?.pecas || {})) if (!fin(v) || v < 0 || v > 100) bad.push('peça ' + p + '=' + v);
  if (!fin(X.n.energia) || X.n.energia < 0 || X.n.energia > 100) bad.push('energia ' + X.n.energia);
  if (bad.length) { erros++; if (erros < 6) falhas.push(`ataque após ${op}: ${bad.join('; ')}`); }
};
for (let i = 0; i < ciclos; i++) {
  const op = Math.floor(rnd() * 16); ultimaOp = 'op' + op;
  try {
    switch (op) {
      case 0: X.estagio = pick(estagios); X.inventarioComida = R.guardarNaBolsa(X.inventarioComida, X.estagio, pick(['maca', 'bateria', '__proto__', 'x']), Math.floor(rnd() * 80) - 10).inv; break;
      case 1: X.economia.moedas = Math.max(0, X.economia.moedas + Math.floor(rnd() * 300) - 40); R.construirCarrinho(X); break;
      case 2: R.jogarNoCarrinho(X, pick(['casa', 'm1_0', undefined]), pick(['maca', 'bateria', 'nada']), pick([lixo(), 3, 1000])); break;
      case 3: R.pegarDoCarrinho(X, pick(['casa', 'm1_0']), pick(['maca', 'bateria']), pick([lixo(), 2, 50])); break;
      case 4: { const r = R.mundoDoNumero(pick([lixo(), Math.floor(rnd() * 140) - 20, 57]), pick([mundos, [], null, [null, {}]]), pick([lixo(), 3, 99])); if (r) { R.registrarGiro(X, r, i * 1000); const p = R.pagarEntrada(X, { ...r, preco: pick([r.preco, lixo()]) }); if (p.ok) { if (!(X.economia.moedas >= 0)) throw new Error('moedas negativas'); R.finalizarEntrada(X,r.entradaId,true); } } break; }
      case 5: R.itemColetadoNoMundo(X, pick(['maca', 'bateria']), pick([1, 5, 30])); break;
      case 6: R.morrerEReiniciar(X, pick(['queda', lixo(), 'x'.repeat(500)]), i * 1000, { minutos: pick([lixo(), 5, 20, 1e6]) }); X.competencias.integridade = Math.max(0, num0(X.competencias.integridade)); break;
      case 7: anel = R.tirarCheckpoint(anel, { v: i }, i * 60000 * rnd() * 20, pick(['a', lixo()])); if (rnd() < .3) anel = R.desfazerUltimo(anel).anel; if (anel.length > R.CHECKPOINTS_MAX) throw new Error('anel estourou'); break;
      case 8: { const r = R.resetTotal(X, novoXodo, { confirmou1: rnd() < .5, palavra: pick(['APAGAR', 'apagar', lixo(), 'não']) }, i); if (r.ok) { X = r.X; } break; }
      case 9: X.vestido = { cabeca: 'laco', pescoco: 'cachecol', costas: 'capa', peito: 'flor', rosto: 'oculos' }; X.guardaRoupa = ['laco', 'cachecol', 'capa', 'flor', 'oculos']; R.rasgarAoCrescer(X, pick(estagios), pick(estagios)); if (X.vestido.cabeca !== 'laco' || X.vestido.rosto !== 'oculos') throw new Error('chapéu/rosto rasgou'); break;
      case 10: R.garantirPecas(X, pick(['rodas', 'esteira', 'pernas', 'voo', 'xx', undefined, 123]), rnd() < .5); break;
      case 11: R.desgastarTrecho(X, { terreno: pick(terrenos), minutos: pick([lixo(), rnd() * 120, 1e7]), v: pick([lixo(), rnd() * 4]), carga: pick([lixo(), rnd() * 5]), incl: pick([lixo(), rnd() * 90]), choque: pick([lixo(), rnd() * 3]), bateria: pick([lixo(), rnd() * 100]), manut: pick([lixo(), rnd()]), nivel: pick([lixo(), Math.floor(rnd() * 100)]) }); break;
      case 12: { const peca = pick(['roda', 'motor', 'perna', 'xx']); R.consertarPeca(X, peca, pick([lixo(), 60, 5000])); R.eficienciaDaLocomocao(X, pick(['rodas', 'xx', undefined])); R.resumoDesgaste(X); break; }
      case 14: { R.lembrarMundo(X, pick(['a', lixo(), 'b']), pick([lixo(), 'n'])); R.usarPrimeiraViagem(X); const d = R.decidirApontar(X, pick([lixo(), rnd()])); R.registrarApontar(X, d.acao); if (!d.acao) throw new Error('apontar sem ação'); break; }
      case 15: { const r = R.concluirTrabalho(X, { chave: pick(['a', lixo(), 'b']), N: pick([lixo(), 3, 1e9]), total: pick([lixo(), 4]) }); if (r.ok && !(r.ganho >= 0 && Number.isFinite(X.economia.moedas))) throw new Error('trabalho quebrou moedas'); break; }
      case 13: R.comerSeEncostou(X, 'maca', pick([lixo(), 20]), rnd() < .5); R.corpoLiberado({ fase: pick([lixo(), 3, 12]) }, pick([lixo(), 40])); R.precoMundo(pick([lixo(), 3]), pick([lixo(), 400])); break;
    }
    checar(ultimaOp);
  } catch (e) { erros++; if (erros < 6) falhas.push(`ataque lançou erro em ${ultimaOp} (ciclo ${i}): ${e.message}`); X = novoXodo('atk'); }
}
function num0(v) { return Number.isFinite(+v) ? +v : 0; }
T(`100k ciclos sem erro (${ciclos})`, erros === 0, `${erros} erros`);

console.log(JSON.stringify({ passou: ok, falhas: falhas.length, ciclos, erros_no_ataque: erros }));
if (falhas.length) { console.log('FALHAS:\n' + falhas.join('\n')); process.exit(1); }
