// mundo.js — mapa do mundo, pesca e masmorra do XODÓ (01/12/2026, a pedido do doug). Lógica pura (sem tela), testável.
// Ideia estudada no Nanomon (mapa que muda por dia e é igual para todos, % explorada por área, pesca, masmorra), refeita com regras próprias.
import { AREAS, sortearAchado } from './achados.js';
import { sortearRoupa } from './roupas.js';

// ---- aleatório fixo por dia (mesmo mapa para todo mundo no mesmo dia)
export function semente(texto) { let h = 2166136261 >>> 0; for (const c of String(texto)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
export function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const diaDe = (d = new Date()) => d.toISOString().slice(0, 10);

export const LADO = 5;
const TIPOS = Object.keys(AREAS);       // horta, cidade, mar, doceria, floresta
const CLIMAS = ['sol', 'chuva', 'nublado', 'vento'];
export function gerarMundo(dia = diaDe()) {
  const r = mulberry32(semente('xodo-mundo-' + dia)), celulas = [];
  for (let i = 0; i < LADO * LADO; i++) { const tipo = TIPOS[Math.floor(r() * TIPOS.length)]; celulas.push({ i, x: i % LADO, y: Math.floor(i / LADO), tipo, ameaca: 1 + Math.floor(r() * 3), clima: CLIMAS[Math.floor(r() * CLIMAS.length)] }); }
  celulas[Math.floor(LADO * LADO / 2)].tipo = 'horta'; celulas[Math.floor(LADO * LADO / 2)].ameaca = 1;       // o centro é a casa vizinha: horta tranquila
  return { dia, celulas };
}
export const celulaDe = (mundo, i) => (Number.isInteger(i) && i >= 0 && i < mundo.celulas.length ? mundo.celulas[i] : null);
export const vizinha = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
export function explorado(x, dia, i) { const m = x.mundo; return m && m.dia === dia && m.explorado ? (m.explorado[i] || 0) : 0; }
// explora uma célula: sobe a % explorada (10 a 25) e devolve a área para o passeio; custa energia pela ameaça
export function explorarCelula(x, mundo, i, aleatorio = Math.random) {
  const c = celulaDe(mundo, i); if (!c) return { ok: false, texto: 'Esse lugar não existe.' };
  if (!x.mundo || x.mundo.dia !== mundo.dia) x.mundo = { dia: mundo.dia, explorado: {}, pos: Math.floor(LADO * LADO / 2) };
  const aqui = celulaDe(mundo, x.mundo.pos);
  if (aqui && c.i !== aqui.i && !vizinha(aqui, c)) return { ok: false, texto: 'Fica longe: vá primeiro pelos lugares vizinhos.' };
  const custo = 8 + c.ameaca * 4; if (x.n.energia < custo + 10) return { ok: false, texto: 'Tô sem bateria pra explorar lá…' };
  x.n.energia = Math.max(0, x.n.energia - custo); x.mundo.pos = c.i; const antes = x.mundo.explorado[c.i] || 0, ganho = 10 + Math.floor(aleatorio() * 16);
  x.mundo.explorado[c.i] = Math.min(100, antes + ganho); return { ok: true, celula: c, area: c.tipo, ganho, total: x.mundo.explorado[c.i], custo, primeiraVez: antes === 0 };
}
export function percentualDoMundo(x, mundo) { const m = x.mundo; if (!m || m.dia !== mundo.dia) return 0; let s = 0; for (const c of mundo.celulas) s += m.explorado[c.i] || 0; return Math.round(s / mundo.celulas.length); }
export function limparMundo(x) {
  const m = x.mundo; if (!m || typeof m !== 'object') return null; const ex = {};
  if (m.explorado && typeof m.explorado === 'object') for (const [k, v] of Object.entries(m.explorado).slice(0, 25)) { const i = +k; if (Number.isInteger(i) && i >= 0 && i < LADO * LADO && Number.isFinite(+v)) ex[i] = Math.max(0, Math.min(100, +v)); }
  return { dia: String(m.dia || '').slice(0, 10), explorado: ex, pos: Number.isInteger(m.pos) && m.pos >= 0 && m.pos < LADO * LADO ? m.pos : Math.floor(LADO * LADO / 2) };
}

// ---- pesca: o mini-jogo da barrinha. A janela de acerto cresce com a agilidade.
export function zonaDaPesca(agil) { const larg = Math.min(30, 12 + Math.max(0, +agil || 0) * 0.15), ini = 55; return { ini, fim: ini + larg }; }
export function resultadoPesca(pos, agil, comidas, aleatorio = Math.random) {
  const z = zonaDaPesca(agil), p = +pos; if (!Number.isFinite(p)) return { tipo: 'nada', texto: 'A linha ficou parada…' };
  const dentro = p >= z.ini && p <= z.fim, perto = p >= z.ini - 8 && p <= z.fim + 8;
  if (!dentro && !(perto && aleatorio() < 0.35)) return { tipo: 'nada', texto: 'Escapou! Tente de novo na faixa verde.' };
  const sorte = aleatorio();
  if (sorte < 0.05) { const r = sortearRoupa('mar', aleatorio, []); if (r) return { tipo: 'roupa', roupa: r, texto: `Pescou uma peça: ${r.nome}!` }; }
  if (sorte < 0.15) return { tipo: 'bota', texto: 'Pescou uma bota velha… (vale um sorrisinho)' };
  const peixes = comidas.filter(c => c.categoria === 'peixes'); const raros = ['lagosta', 'ostra', 'polvo', 'caranguejo', 'salmao', 'atum'];
  const lista = peixes.filter(c => (dentro ? true : !raros.includes(c.id))); const pool = lista.filter(c => raros.includes(c.id) ? aleatorio() < (dentro ? 0.35 : 0) : true);
  const f = (pool.length ? pool : peixes)[Math.floor(aleatorio() * (pool.length ? pool.length : peixes.length))]; return { tipo: 'peixe', comida: f, texto: `Pescou: ${f.nomeRobo || f.nome}!` };
}

// ---- masmorra: andares com monstros, baús e armadilhas. A luta usa os atributos dele; o resultado é um relato.
const MONSTROS = ['Rato de Engrenagem', 'Morcego de Fio', 'Gosma de Óleo', 'Armadura Vazia', 'Aranha de Solda', 'Golem de Sucata', 'Fantasma de Pixel', 'Guardião de Parafusos'];
export const poderDe = (x) => (x.atrib.forca * 1.0 + x.atrib.agil * 0.5 + x.atrib.vida * 0.5 + (x.n.disciplina || 0) * 0.3 + (x.n.saude || 0) * 0.2);
export function rodarMasmorra(x, comidas, andares = 3, aleatorio = Math.random) {
  if (x.estagio === 'ovo' || x.estagio === 'bebe') return { ok: false, texto: 'Ainda sou pequeno pra masmorra!' }; if (x.n.energia < 30) return { ok: false, texto: 'Tô sem bateria pra masmorra…' };
  const andaresN = Math.max(1, Math.min(8, Math.floor(andares))), log = [], ganhos = { comidas: [], roupas: [], atrib: { forca: 0, agil: 0, vida: 0 } }; let feitos = 0, venceu = true, vida = 100;
  for (let a = 1; a <= andaresN; a++) {
    const evento = aleatorio(); feitos = a;
    if (evento < 0.55) {
      const m = MONSTROS[Math.floor(aleatorio() * MONSTROS.length)], forcaM = 14 + a * 12 + aleatorio() * 10, meu = poderDe(x) + aleatorio() * 25;
      if (meu > forcaM) { log.push(`Andar ${a}: venceu ${m}!`); ganhos.atrib.forca += 0.4; ganhos.atrib.agil += 0.2; x.n.energia = Math.max(0, x.n.energia - 6); }
      else { vida -= 35; x.n.energia = Math.max(0, x.n.energia - 10); log.push(`Andar ${a}: ${m} era forte demais (perdeu energia).`); if (vida <= 0) { venceu = false; log.push('Voltou correndo para casa.'); break; } }
    } else if (evento < 0.8) {
      const f = sortearAchado(comidas, null, aleatorio); ganhos.comidas.push(f); const rr = aleatorio() < 0.35 ? sortearRoupa('masmorra', aleatorio, []) : null; if (rr) ganhos.roupas.push(rr);
      log.push(`Andar ${a}: achou um baú com ${f.nomeRobo || f.nome}${rr ? ' e a peça ' + rr.nome : ''}!`);
    } else if (evento < 0.92) { vida -= 15; x.n.energia = Math.max(0, x.n.energia - 5); log.push(`Andar ${a}: armadilha de espinhos (um arranhão).`); }
    else { x.n.energia = Math.min(100, x.n.energia + 10); ganhos.atrib.vida += 0.3; log.push(`Andar ${a}: sala de descanso (recuperou um pouco).`); }
  }
  return { ok: true, venceu, andares: feitos, log, ganhos, texto: venceu ? `Masmorra: chegou ao andar ${feitos}!` : `Masmorra: voltou no andar ${feitos}.` };
}
