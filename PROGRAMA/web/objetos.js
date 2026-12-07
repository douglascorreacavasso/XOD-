// objetos.js — objetos do quartinho do XODÓ e o "cérebro" que aprende com eles (01/12/2026). Lógica pura, sem tela.
// O bichinho NÃO sabe de antemão o que cada objeto faz: ele prevê o efeito (regressão linear online sobre as características do objeto),
// escolhe pelo que precisa (com 15% de curiosidade), USA, vê o que realmente mudou nas necessidades e corrige o modelo (gradiente).
// Como o modelo olha as características, ele também GENERALIZA: prevê o efeito de um objeto novo (desenhado ou importado pelo doug)
// antes de tocar nele. Aprendizado de máquina próprio, sem modelo de fora.

export const NEC = ['alegria', 'energia', 'higiene', 'sono', 'saude', 'disciplina'];
export const CATS = ['descanso', 'comida', 'higiene', 'brinquedo', 'livro', 'musica', 'tecno', 'jardim', 'arte', 'esporte', 'cubo', 'esfera', 'cilindro', 'cone', 'argola', 'modelo'];
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));

// catálogo do quarto: efeitos reais de cada uso (o bichinho descobre isso brincando)
export const CATALOGO = [
  { id: 'cama',       nome: 'Caminha',               desc: 'Onde ele dorme. Segure-o com a mãozinha e solte aqui para dormir.', interesse: 'sono',    cat: 'descanso',  efeito: { sono: 28, energia: 6, alegria: 2 } },
  { id: 'abajur',     nome: 'Abajur',                desc: 'Clique para apagar ou acender a luz do quarto.',                   interesse: null,      cat: 'descanso',  efeito: {} },
  { id: 'carregador', nome: 'Estação de recarga',    desc: 'Recarrega só um pouquinho quando ele encosta nela (a base é grátis e fixa). Para ganhar mais energia ele precisa comer, e só come encostando na comida.', interesse: 'tecno',   cat: 'tecno',     efeito: { energia: 8 } },
  { id: 'banheira',   nome: 'Banheira de óleo',      desc: 'Banho: deixa ele limpinho e as juntas lisas.',                     interesse: 'limpeza', cat: 'higiene',   efeito: { higiene: 40, saude: 3, alegria: 2 } },
  { id: 'almofada',   nome: 'Almofadão',             desc: 'Macio para descansar e se aconchegar.',                            interesse: 'sono',    cat: 'descanso',  efeito: { alegria: 6, sono: 5 } },
  { id: 'caixa',      nome: 'Caixa de brinquedos',   desc: 'Cheia de brinquedos. Ele sempre acha algo pra fazer.',            interesse: 'esporte', cat: 'brinquedo', efeito: { alegria: 8, energia: -2 } },
  { id: 'bola',       nome: 'Bola saltitante',       desc: 'Dá para chutar, rolar e arremessar. Você pode pegar com a mão.',   interesse: 'esporte', cat: 'brinquedo', efeito: { alegria: 12, energia: -6 } },
  { id: 'estante',    nome: 'Estante de livros',     desc: 'Livros de parafuso e circuito. Lendo ele fica mais disciplinado.', interesse: 'livro',   cat: 'livro',     efeito: { disciplina: 6, alegria: 2, energia: -2 } },
  { id: 'teclado',    nome: 'Teclado musical',       desc: 'Cada tecla faz uma nota. Ele adora batucar.',                      interesse: 'musica',  cat: 'musica',    efeito: { alegria: 10, energia: -3 } },
  { id: 'telinha',    nome: 'Telinha de jogos',      desc: 'Joguinho de pixels. Diverte, mas cansa a bateria.',                interesse: 'tecno',   cat: 'tecno',     efeito: { alegria: 9, energia: -4, disciplina: -1 } },
  { id: 'planta',     nome: 'Vasinho de planta',     desc: 'Ele rega e cuida. Planta faz bem à saúde.',                        interesse: 'jardim',  cat: 'jardim',    efeito: { saude: 6, alegria: 3 } },
  { id: 'cavalete',   nome: 'Cavalete de pintura',   desc: 'Ele pinta quadros de parafuso. Capricha.',                         interesse: 'arte',    cat: 'arte',      efeito: { alegria: 8, energia: -3, disciplina: 1 } },
  { id: 'espelho',    nome: 'Espelho',               desc: 'Ele faz careta para si mesmo.',                                    interesse: 'arte',    cat: 'arte',      efeito: { alegria: 5 } },
  { id: 'saco',       nome: 'Saco de pancada',       desc: 'Academia do Xodó: boxe sobe a Força e baixa a Agilidade (visto no Nanomon, versão própria em 3D).', interesse: 'esporte', cat: 'esporte', efeito: { disciplina: 3, energia: -8 } },
  { id: 'esteira',    nome: 'Esteira de treino',     desc: 'Corrida de mentirinha. Treino de verdade.',                        interesse: 'esporte', cat: 'esporte',   efeito: { disciplina: 5, energia: -9, saude: 1 } },
  { id: 'lixeira',    nome: 'Lixeirinha',            desc: 'Arraste a sujeira até aqui, ou clique na sujeira para limpar.',    interesse: 'limpeza', cat: 'higiene',   efeito: { higiene: 3 } },
];
export const POR_ID = Object.assign(Object.create(null), Object.fromEntries(CATALOGO.map(o => [o.id, o])));      // sem protótipo: id '__proto__' não vira objeto

// objeto criado/importado pelo doug: o efeito VERDADEIRO sai da forma e do tamanho (o bichinho não sabe: aprende brincando)
export function efeitoPorForma(o) {
  const t = lim(o.tamanho == null ? 0.5 : o.tamanho, 0, 1), a = lim(o.alongado == null ? 0.2 : o.alongado, 0, 1);
  const base = { esfera: { alegria: 10, energia: -5 }, cubo: { alegria: 4, disciplina: 3 }, cilindro: { alegria: 6, energia: -2 }, cone: { alegria: 5, disciplina: 2 }, argola: { alegria: 6, energia: -6 },
    modelo: { alegria: 4 + 6 * a, energia: -2 - 3 * t, disciplina: 1 + 3 * (1 - a) } }[o.forma] || { alegria: 3 };
  const esc = 0.6 + 0.8 * (o.forma === 'modelo' ? 0.5 : (1 - t));     // objeto menor é mais gostoso de brincar
  const r = {}; for (const [k, v] of Object.entries(base)) r[k] = +(v * esc).toFixed(2);
  return r;
}
export function interesseDoCriado(o) { return { esfera: 'esporte', argola: 'esporte', cubo: 'arte', cilindro: 'musica', cone: 'arte', modelo: 'arte' }[o.forma] || 'arte'; }
export function efeitoVerdadeiro(o) { return o.cat && o.cat !== 'custom' && POR_ID[o.id] ? POR_ID[o.id].efeito : efeitoPorForma(o); }

// características (o que o modelo enxerga): categoria/forma em one-hot + tamanho + alongado + viés
export function caracteristicas(o) {
  const f = new Array(CATS.length + 3).fill(0);
  const c = o.cat && o.cat !== 'custom' ? o.cat : o.forma;
  const i = CATS.indexOf(c); if (i >= 0) f[i] = 1;
  if (o.cat === 'custom' || !o.cat) f[CATS.indexOf('brinquedo')] = 0.5;      // objeto criado costuma ser brinquedo
  f[CATS.length] = lim(o.tamanho == null ? 0.5 : o.tamanho, 0, 1); f[CATS.length + 1] = lim(o.alongado == null ? 0.2 : o.alongado, 0, 1); f[CATS.length + 2] = 1;
  return f;
}

// aplica o uso: efeito real com um pouco de acaso (±15%); devolve as mudanças que realmente aconteceram
export function aplicarUso(x, o, aleatorio = Math.random) {
  const ef = efeitoVerdadeiro(o), real = {};
  for (const k of NEC) {
    const v = ef[k] || 0; if (!v) continue;
    const ruido = 1 + (aleatorio() - 0.5) * 0.3, antes = x.n[k];
    x.n[k] = lim(antes + v * ruido); real[k] = +(x.n[k] - antes).toFixed(2);
  }
  return real;
}

export class Cerebro {
  constructor() { this.W = Object.fromEntries(NEC.map(k => [k, new Array(CATS.length + 3).fill(0)])); this.n = {}; this.usos = 0; this.erro = []; this.eps = 0.15; this.taxa = 0.45; }
  prever(o) { const f = caracteristicas(o), r = {}; for (const k of NEC) { let s = 0; for (let i = 0; i < f.length; i++) s += this.W[k][i] * f[i]; r[k] = s; } return r; }
  // quanto o bichinho "quer" este objeto agora: soma do que ele espera ganhar × o quanto cada necessidade está baixa, mais curiosidade por objeto pouco usado
  valor(o, nivel) {
    const p = this.prever(o); let v = 0;
    for (const k of NEC) { const urg = k === 'disciplina' ? 0.25 : (100 - (nivel[k] ?? 50)) / 100; v += urg * p[k]; }
    return v + 6 / Math.sqrt(1 + (this.n[o.id] || 0));
  }
  escolher(objs, nivel, aleatorio = Math.random) {
    if (!objs.length) return null;
    if (aleatorio() < this.eps) return { obj: objs[Math.floor(aleatorio() * objs.length)], motivo: 'curiosidade' };
    let melhor = null, mv = -1e9; for (const o of objs) { const v = this.valor(o, nivel); if (v > mv) { mv = v; melhor = o; } }
    return { obj: melhor, motivo: 'preferido', valor: +mv.toFixed(2) };
  }
  // corrige o modelo com o que realmente aconteceu (gradiente do erro quadrático)
  // 'saturadas': necessidades que já estavam no teto/piso (o efeito foi cortado em 0 ou 100): ficam de fora, senão ele "aprende" um efeito menor do que o real
  aprender(o, real, saturadas = []) {
    const f = caracteristicas(o), p = this.prever(o); let e = 0, nk = 0;
    for (const k of NEC) { if (saturadas.includes(k)) continue; const alvo = real[k] || 0, err = alvo - p[k]; e += Math.abs(err); nk++; for (let i = 0; i < f.length; i++) this.W[k][i] += this.taxa * err * f[i] / 3; }
    this.n[o.id] = (this.n[o.id] || 0) + 1; this.usos++; const med = +(e / Math.max(1, nk)).toFixed(3); this.erro.push(med); if (this.erro.length > 200) this.erro.shift();
    return med;
  }
  erroRecente(k = 20) { const e = this.erro.slice(-k); return e.length ? +(e.reduce((a, b) => a + b, 0) / e.length).toFixed(3) : null; }
  exportar() { return { W: this.W, n: this.n, usos: this.usos, erro: this.erro.slice(-100) }; }
  importar(d) {
    if (!d || typeof d !== 'object') return;
    if (d.W) for (const k of NEC) if (Array.isArray(d.W[k]) && d.W[k].length === this.W[k].length && d.W[k].every(Number.isFinite)) this.W[k] = d.W[k].slice();
    if (d.n && typeof d.n === 'object') for (const [k, v] of Object.entries(d.n).slice(0, 300)) if (Number.isFinite(v)) this.n[String(k).slice(0, 40)] = v;
    if (Number.isFinite(d.usos)) this.usos = d.usos; if (Array.isArray(d.erro)) this.erro = d.erro.filter(Number.isFinite).slice(-100);
  }
}

// nós do grafo GEP: a REGRA aprendida ("objeto → efeito medido") e a RECEITA de escolha (necessidade → objeto)
export function nosDoUso(o, real, motivo, nivelAntes) {
  const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_]+/g, '_').slice(0, 50);
  const maior = Object.entries(real).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
  const nec = Object.entries(nivelAntes).filter(([k]) => k !== 'disciplina').sort((a, b) => a[1] - b[1])[0];
  return [
    { nome: `regra_objeto_${slug(o.id)}_${maior ? maior[0] : 'nada'}`, tipo: 'regra', camada: 'regras', texto: `Regra medida: usar "${o.nome}" muda ${JSON.stringify(real)} (efeito principal: ${maior ? maior[0] + ' ' + maior[1] : 'nenhum'}).` },
    { nome: `receita_escolha_${nec ? nec[0] : 'livre'}_${slug(o.id)}`, tipo: 'receita', camada: 'receitas', texto: `Receita aprendida: com ${nec ? nec[0] + ' em ' + Math.round(nec[1]) : 'tudo bem'}, ele escolhe "${o.nome}" (${motivo}).` },
  ];
}

// ---------------------------------------------------------------- cardápio (ideia estudada no Nanomon: a COMIDA muda como ele evolui)
// Todas as comidas são originais. Cada uma tem efeito próprio e soma ponto num interesse, que abre evoluções diferentes.
export const COMIDAS = [
  { id: 'bateria',  nome: 'Barra de bateria',    emoji: '🔋', efeito: { energia: 30, alegria: 3 },              interesse: 'comida' },
  { id: 'torta',    nome: 'Torta de brócolis',   emoji: '🥧', efeito: { energia: 18, alegria: 10 },             interesse: 'comida', peso: 3 },
  { id: 'cogumelo', nome: 'Cogumelo encantado',  emoji: '🍄', efeito: { energia: 8, saude: 6, alegria: 5 },     interesse: 'jardim' },
  { id: 'peixinho', nome: 'Peixinho de lata',    emoji: '🐟', efeito: { energia: 14, saude: 4 },                interesse: 'esporte' },
  { id: 'melao',    nome: 'Melão cromado',       emoji: '🍈', efeito: { energia: 10, alegria: 6, higiene: -3 }, interesse: 'comida' },
  { id: 'dango',    nome: 'Dango de olhinho',    emoji: '🍡', efeito: { energia: 12, alegria: 8 },              interesse: 'arte' },
  { id: 'tonico',   nome: 'Tônico de treino',    emoji: '🧪', efeito: { disciplina: 8, energia: -4, saude: 2 }, interesse: 'esporte' },
  { id: 'chip',     nome: 'Chip da felicidade',  emoji: '💾', efeito: { alegria: 25 },                           interesse: 'tecno', peso: 2 },
];
// 01/12: cardápio grande (comidas.js). Os 8 de cima ficam (categoria 'robo', com o nome de robô igual ao nome); a lista grande entra por baixo sem repetir id.
import { COMIDAS_GRANDE } from './comidas.js';
for (const c of COMIDAS) { c.categoria = 'robo'; c.nomeRobo = c.nome; }
{ const ids = new Set(COMIDAS.map(c => c.id)); for (const c of COMIDAS_GRANDE) if (!ids.has(c.id)) { COMIDAS.push(c); ids.add(c.id); } }
export const COMIDA_POR_ID = Object.assign(Object.create(null), Object.fromEntries(COMIDAS.map(c => [c.id, c])));
// come: respeita o sono e a barriga cheia; devolve {ok, texto, real, comida}
export function comer(x, id, aleatorio = Math.random) {
  const c = COMIDA_POR_ID[id]; if (!c) return { ok: false, texto: 'Essa comida não existe.', real: {} };
  if (x.dormindo) return { ok: false, texto: 'Zzz… ele está dormindo.', real: {} };
  if ((c.efeito.energia || 0) > 0 && x.n.energia >= 98) return { ok: false, texto: 'Tô cheio! Não cabe mais nada.', real: {} };
  const real = {};
  for (const k of NEC) { const v = c.efeito[k] || 0; if (!v) continue; const antes = x.n[k]; x.n[k] = lim(antes + v * (1 + (aleatorio() - 0.5) * 0.2)); real[k] = +(x.n[k] - antes).toFixed(2); }
  if (c.peso) x.n.peso = lim(x.n.peso + c.peso, 1, 99);
  x.hibernando = false;
  return { ok: true, texto: `${c.emoji} ${c.nomeRobo || c.nome}! ${x.n.peso > 60 && c.peso ? 'Gostoso… mas tô ficando pesadinho.' : 'Delícia!'}`, real, comida: c };
}
