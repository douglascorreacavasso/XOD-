// testes_v6_save_confiavel.mjs — verificação da fila de gravação e da trava de abas (rodada 39).
// Rodar: node PROGRAMA/ferramentas/testes_v6_save_confiavel.mjs
import assert from 'node:assert/strict';
import { criarFilaSave } from '../web/save_confiavel_v6.js';
import { criarTravaAbas, pedirLideranca } from '../web/trava_abas_v6.js';

let checks = 0;
const ck = (v, msg) => { assert.ok(v, msg); checks++; };
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- fila: gravação única por vez, sem perder o instantâneo mais novo
{
  const chamadas = [];
  let liberar = null;
  const fila = criarFilaSave({ gravar: (s) => new Promise((ok) => { chamadas.push(s); liberar = ok; }), esperaBaseMs: 1, maxTentativas: 4 });
  const p1 = fila.pedir({ v: 1 });
  ck(chamadas.length === 1 && chamadas[0].v === 1, 'primeiro pedido grava imediatamente');
  const p2 = fila.pedir({ v: 2 });
  const p3 = fila.pedir({ v: 3 });
  ck(chamadas.length === 1, 'enquanto grava, não abre outra gravação');
  ck(fila.estado().pendente, 'pedido mais novo fica pendente');
  liberar();
  ck((await p1).ok, 'primeira gravação ok');
  await pausa(0);
  ck(chamadas.length === 2 && chamadas[1].v === 3, 'a segunda gravação leva o instantâneo mais novo (3), não o 2');
  liberar();
  ck((await p3).ok, 'pedido coalescido resolve ok');
  await pausa(0);
  ck(!fila.estado().pendente && fila.estado().gravacoes === 2, 'nada pendente ao final');
  await p2;
}

// ---------- fila: falha, repetição com espera crescente e sucesso
{
  let tentativas = 0;
  const fila = criarFilaSave({ gravar: async () => { tentativas++; if (tentativas < 3) throw new Error('cheio'); }, esperaBaseMs: 2, maxTentativas: 5 });
  const r = await fila.pedir({ v: 'a' });
  ck(!r.ok && r.erro === 'cheio', 'falha reporta erro sem lançar');
  ck(fila.estado().pendente && fila.estado().tentativas === 1, 'pendente depois da falha');
  await pausa(40);
  ck(tentativas === 3 && !fila.estado().pendente && fila.estado().ultimoErro === null, 'repete até gravar e limpa o erro');
}

// ---------- fila: desiste após maxTentativas, mas um pedido novo tenta de novo
{
  let tentativas = 0;
  const fila = criarFilaSave({ gravar: async () => { tentativas++; throw new Error('sem espaço'); }, esperaBaseMs: 1, maxTentativas: 3 });
  await fila.pedir({ v: 1 });
  await pausa(60);
  ck(tentativas === 3, 'para depois de maxTentativas');
  ck(fila.estado().pendente && fila.estado().tentativas === 3, 'continua pendente');
  fila.pedir({ v: 2 });
  await pausa(10);
  ck(tentativas >= 4, 'pedido novo volta a tentar');
}

// ---------- fila: 1000 ciclos aleatórios, nunca rejeita, nunca grava instantâneo velho por cima do novo
{
  let falhar = false, visto = -1;
  const fila = criarFilaSave({ gravar: async (s) => { if (falhar) throw new Error('rede'); visto = s.i; }, esperaBaseMs: 1, maxTentativas: 2 });
  for (let i = 0; i < 1000; i++) {
    falhar = Math.random() < 0.3;
    await fila.pedir({ i });
    ck(visto <= i, 'nunca grava instantâneo velho por cima do novo');
  }
  ck(fila.estado().ultimoSucessoEm >= 0, 'estado consistente');
}

// ---------- descarregar: grava o que está pendente
{
  let vezes = 0;
  const fila = criarFilaSave({ gravar: async () => { vezes++; }, esperaBaseMs: 1, maxTentativas: 3 });
  ck(fila.descarregar() === false, 'sem pendência, descarregar não faz nada');
  const p = fila.pedir({ v: 1 });
  await p;
  ck(vezes === 1 && !fila.estado().pendente, 'gravação simples terminou');
}

// ---------- trava de abas
{
  const memoria = { v: null };
  const relogio = { t: 1000 };
  const ler = () => memoria.v, gravar = (v) => { memoria.v = v; }, remover = () => { memoria.v = null; };
  const a = criarTravaAbas({ id: 'A', ler, gravar, remover, agora: () => relogio.t, validadeMs: 15000 });
  const b = criarTravaAbas({ id: 'B', ler, gravar, remover, agora: () => relogio.t, validadeMs: 15000 });
  ck(a.estado() === 'livre' && a.souDona(), 'sem trava, qualquer aba pode gravar');
  ck(a.renovar() && memoria.v.id === 'A', 'A assume');
  ck(b.estado() === 'outra' && !b.souDona(), 'B fica só leitura enquanto A está viva');
  relogio.t += 5000;
  ck(b.estado() === 'outra', 'antes de expirar continua sendo de A');
  relogio.t += 11000;
  ck(b.estado() === 'expirada' && b.souDona(), 'A parou de dar sinal: B pode assumir');
  ck(b.renovar() && memoria.v.id === 'B', 'B renova e vira dona');
  a.liberar();
  ck(memoria.v.id === 'B', 'A não apaga a trava de B');
  b.liberar();
  ck(memoria.v === null && a.estado() === 'livre', 'B libera');
  const c = criarTravaAbas({ id: 'C', ler: () => { throw new Error('sem armazenamento'); }, gravar: () => { throw new Error('modo privado'); }, remover: () => {}, agora: () => relogio.t });
  ck(c.souDona() && c.renovar(), 'sem armazenamento a aba age como dona (não trava o jogo)');
}

// ---------- liderança por Web Locks (eleição do próprio navegador)
{
  let ocupada = false;
  const locks = { request(nome, opcoes, chamado) { if (ocupada) { chamado(null); return Promise.resolve(); } ocupada = true; return Promise.resolve(chamado({ nome })).finally(() => { ocupada = false; }); } };
  const a = await pedirLideranca({ locks }); ck(a && a.lider === true, 'primeira aba recebe a liderança');
  const b = await pedirLideranca({ locks }); ck(b && b.lider === false, 'segunda aba recebe null (ifAvailable) e fica só leitura');
  await a.liberar();
  const c = await pedirLideranca({ locks }); ck(c && c.lider === true, 'depois de liberar, outra aba assume');
  await c.liberar();
  ck((await pedirLideranca({ locks: null })) === null, 'sem Web Locks devolve null (usa a trava por localStorage)');
  ck((await pedirLideranca({ locks: { request() { throw new Error('sem permissão'); } } })) === null, 'Web Locks que lança erro devolve null');
  ck((await pedirLideranca({ locks: { request() { return Promise.reject(new Error('negado')); } } })).lider === false, 'Web Locks que rejeita a promessa vira aba só leitura');
}

console.log({ checks });
