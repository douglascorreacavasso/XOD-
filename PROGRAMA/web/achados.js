// achados.js — comidas ENCONTRADAS no passeio e a ATENÇÃO do Xodó (01/12/2026, a pedido do doug).
// No Nanomon o item aparece com um barulhinho e o bichinho passa reto se você não clicar a tempo ("não teve inteligência nele").
// No XODÓ é diferente: ele PERCEBE o achado, decide se vai buscar e APRENDE com o resultado, mesmo quando decide ignorar (aprende com o que perdeu).
// Lógica pura (sem tela): serve ao app e aos testes. Escrito pelo Claude em 01/12/2026. Aprendizado próprio, sem modelo de fora.
import { NEC } from './objetos.js';

export const AREAS = {
  horta:    { nome: 'Horta',            emoji: '🌱', cats: ['frutas', 'verduras'],                    perigo: 0.8, selvagens: ['Lesma de Parafuso', 'Besouro Enferrujado', 'Minhoca Elétrica'] },
  cidade:   { nome: 'Cidade',           emoji: '🏙️', cats: ['lanches', 'brasileiros', 'petiscos'],    perigo: 1.1, selvagens: ['Pombo Pixelado', 'Rato de Bateria', 'Carrinho Fujão'] },
  mar:      { nome: 'Praia e mar',      emoji: '🌊', cats: ['peixes', 'mundo'],                       perigo: 1.0, selvagens: ['Caranguejo Cromado', 'Tubarãozinho de Lata', 'Água-viva Néon'] },
  doceria:  { nome: 'Doceria',          emoji: '🍭', cats: ['doces', 'bebidas', 'laticinios'],        perigo: 0.7, selvagens: ['Gosma de Calda', 'Formiga Açucarada', 'Pirulito Bravo'] },
  floresta: { nome: 'Floresta mágica',  emoji: '🍄', cats: ['verduras', 'cafe', 'sopas', 'robo'],     perigo: 1.3, selvagens: ['Cogumelo Zangado', 'Vaga-lume Pirado', 'Gosma de Musgo'] },
};
const sig = z => 1 / (1 + Math.exp(-z));
const areaDe = (id) => (Object.hasOwn(AREAS, id) ? AREAS[id] : null);      // id '__proto__' não vira área
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

// quanto o achado ajuda AGORA: soma (urgência da necessidade × efeito da comida) / 30; vai de ~-0.3 a ~1
export function utilidade(item, nivel) {
  let u = 0; const ef = item.efeito || {};
  for (const k of NEC) { const v = ef[k] || 0; if (!v) continue; const urg = k === 'disciplina' ? 0.25 : (100 - (nivel[k] ?? 50)) / 100; u += (v > 0 ? urg : (1 - urg) * 0.6) * v / 30; }
  return lim(u, -0.5, 1.2);
}

export function sortearAchado(comidas, areaId, aleatorio = Math.random) {
  const a = areaDe(areaId), cats = a ? a.cats : null;
  const lista = cats ? comidas.filter(c => cats.includes(c.categoria)) : comidas;
  const pool = lista.length ? lista : comidas; return pool[Math.floor(aleatorio() * pool.length)];
}

// atenção: probabilidade de ir buscar o achado = sigmoide(viés + gosto pela categoria + peso × utilidade).
// Aprende por entropia cruzada: puxa a probabilidade para o quanto o achado realmente valia (visto depois), inclusive quando ele ignorou.
export class Atencao {
  constructor() { this.b = -0.6; this.w = {}; this.k = 1.4; this.vistos = 0; this.pegou = 0; this.ignorou = 0; this.lr = 0.5; this.hist = []; }
  prob(item, nivel) { return sig(this.b + (this.w[item.categoria] || 0) + this.k * utilidade(item, nivel)); }
  decidir(item, nivel, aleatorio = Math.random) { const p = this.prob(item, nivel); this.vistos++; const vai = aleatorio() < p; if (vai) this.pegou++; else this.ignorou++; return { vai, p: +p.toFixed(3) }; }
  // alvo: o quanto o achado valia (0..1), medido depois (comeu: ganho real; ignorou e passou o tempo: utilidade que perdeu)
  aprender(item, nivel, valor) {
    const alvo = lim(0.15 + valor, 0.02, 0.98), p = this.prob(item, nivel), erro = alvo - p;
    this.b += this.lr * erro * 0.5; this.w[item.categoria] = lim((this.w[item.categoria] || 0) + this.lr * erro, -3, 3); this.k = lim(this.k + this.lr * erro * 0.3 * utilidade(item, nivel), 0, 4);
    this.hist.push(+Math.abs(erro).toFixed(3)); if (this.hist.length > 200) this.hist.shift(); return +erro.toFixed(3);
  }
  chanceMedia() { return this.vistos ? +(this.pegou / this.vistos).toFixed(3) : null; }
  exportar() { return { b: this.b, w: this.w, k: this.k, vistos: this.vistos, pegou: this.pegou, ignorou: this.ignorou, hist: this.hist.slice(-100) }; }
  importar(d) {
    if (!d || typeof d !== 'object') return;
    for (const [c, mx] of [['b', 5], ['k', 4]]) if (Number.isFinite(d[c])) this[c] = lim(d[c], -mx, mx);
    if (d.w && typeof d.w === 'object') for (const [c, v] of Object.entries(d.w).slice(0, 40)) if (Number.isFinite(v)) this.w[String(c).slice(0, 30)] = lim(v, -3, 3);
    for (const c of ['vistos', 'pegou', 'ignorou']) if (Number.isFinite(d[c]) && d[c] >= 0) this[c] = Math.floor(d[c]);
    if (Array.isArray(d.hist)) this.hist = d.hist.filter(Number.isFinite).slice(-100);
  }
}

// nós do grafo GEP: a REGRA aprendida sobre achados e a RECEITA da decisão
export function nosDoAchado(item, p, vai, valor, nivel) {
  const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_]+/g, '_').slice(0, 50);
  const nec = Object.entries(nivel).filter(([k]) => k !== 'disciplina' && k !== 'peso').sort((a, b) => a[1] - b[1])[0];
  return [
    { nome: `regra_achado_${slug(item.categoria)}_${vai ? 'pegou' : 'ignorou'}`, tipo: 'regra', camada: 'regras', texto: `Regra medida: achado "${item.nome}" (${item.categoria}) valia ${valor.toFixed(2)}; ele ${vai ? 'foi buscar' : 'ignorou'} com chance ${Math.round(p * 100)}%.` },
    { nome: `receita_atencao_${nec ? nec[0] : 'livre'}_${slug(item.categoria)}`, tipo: 'receita', camada: 'receitas', texto: `Receita aprendida: com ${nec ? nec[0] + ' em ' + Math.round(nec[1]) : 'tudo bem'}, achado de ${item.categoria} vale a pena buscar.` },
  ];
}

// passeio: o que ele acha e com quem esbarra (versão simples, as contas ficam no app)
export function sortearPasseio(comidas, areaId, aleatorio = Math.random) {
  const a = areaDe(areaId); if (!a) return null;
  const n = 1 + Math.floor(aleatorio() * 3), achados = []; for (let i = 0; i < n; i++) achados.push(sortearAchado(comidas, areaId, aleatorio));
  const luta = aleatorio() < 0.55 ? a.selvagens[Math.floor(aleatorio() * a.selvagens.length)] : null;
  return { area: a, achados, selvagem: luta };
}
