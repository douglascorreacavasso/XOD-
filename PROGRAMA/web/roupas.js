// roupas.js — guarda-roupa do XODÓ (01/12/2026): peças para vestir, onde se ganha cada uma e as regras de vestir/tirar. Lógica pura (sem tela).
// Cores suaves, sem listras (regra de conforto visual do doug). As peças são achadas em passeios, na pesca e na masmorra: não há loja.
export const SLOTS = { cabeca: 'Cabeça', rosto: 'Rosto', pescoco: 'Pescoço', costas: 'Costas', peito: 'Peito' };
export const ROUPAS = [
  { id: 'laco',         nome: 'Laço rosa',            slot: 'cabeca',  emoji: '🎀', cor: '#ff9fc4', raro: 0, onde: ['inicio', 'doceria'] },
  { id: 'cartola',      nome: 'Cartola de gala',      slot: 'cabeca',  emoji: '🎩', cor: '#3a3548', raro: 1, onde: ['cidade'] },
  { id: 'boina',        nome: 'Boina de artista',     slot: 'cabeca',  emoji: '🧢', cor: '#c0506a', raro: 0, onde: ['cidade', 'doceria'] },
  { id: 'gorro',        nome: 'Gorro de lã',          slot: 'cabeca',  emoji: '🧶', cor: '#9fc4e8', raro: 0, onde: ['horta', 'floresta'] },
  { id: 'coroa',        nome: 'Coroa de papel',       slot: 'cabeca',  emoji: '👑', cor: '#f4d060', raro: 2, onde: ['masmorra'] },
  { id: 'capacete',     nome: 'Capacete de aventura', slot: 'cabeca',  emoji: '⛑️', cor: '#e8b848', raro: 1, onde: ['masmorra', 'cidade'] },
  { id: 'tiara_flores', nome: 'Tiara de flores',      slot: 'cabeca',  emoji: '🌸', cor: '#f4a8c8', raro: 1, onde: ['horta', 'floresta'] },
  { id: 'chapeu_cogu',  nome: 'Chapéu de cogumelo',   slot: 'cabeca',  emoji: '🍄', cor: '#e07a7a', raro: 1, onde: ['floresta'] },
  { id: 'oculos',       nome: 'Óculos redondos',      slot: 'rosto',   emoji: '👓', cor: '#4a4a5a', raro: 0, onde: ['cidade', 'horta'] },
  { id: 'oculos_sol',   nome: 'Óculos de sol',        slot: 'rosto',   emoji: '🕶️', cor: '#2a2a34', raro: 1, onde: ['mar'] },
  { id: 'bigode',       nome: 'Bigode de gala',       slot: 'rosto',   emoji: '🥸', cor: '#5a3a2a', raro: 1, onde: ['cidade'] },
  { id: 'mascara',      nome: 'Máscara de herói',     slot: 'rosto',   emoji: '🦸', cor: '#6a78e0', raro: 2, onde: ['masmorra'] },
  { id: 'cachecol',     nome: 'Cachecol de lã',       slot: 'pescoco', emoji: '🧣', cor: '#e8a0a0', raro: 0, onde: ['horta', 'floresta'] },
  { id: 'gravata',      nome: 'Gravata-borboleta',    slot: 'pescoco', emoji: '🎀', cor: '#7a8ae0', raro: 0, onde: ['cidade'] },
  { id: 'colar',        nome: 'Colar de engrenagem',  slot: 'pescoco', emoji: '⚙️', cor: '#c8c8d8', raro: 1, onde: ['mar', 'masmorra'] },
  { id: 'capa',         nome: 'Capa de super-herói',  slot: 'costas',  emoji: '🦸', cor: '#e07a8a', raro: 1, onde: ['masmorra', 'cidade'] },
  { id: 'mochila',      nome: 'Mochila de passeio',   slot: 'costas',  emoji: '🎒', cor: '#8ac4a8', raro: 0, onde: ['horta', 'mar', 'floresta'] },
  { id: 'asinhas',      nome: 'Asinhas de fada',      slot: 'costas',  emoji: '🧚', cor: '#c8e8f8', raro: 2, onde: ['floresta', 'doceria'] },
  { id: 'medalha',      nome: 'Medalha de campeão',   slot: 'peito',   emoji: '🏅', cor: '#f0c848', raro: 2, onde: ['masmorra'] },
  { id: 'colete',       nome: 'Colete de explorador', slot: 'peito',   emoji: '🦺', cor: '#e8c878', raro: 0, onde: ['horta', 'mar'] },
  { id: 'flor',         nome: 'Florzinha no peito',   slot: 'peito',   emoji: '🌼', cor: '#f8e080', raro: 0, onde: ['horta', 'doceria'] },
  { id: 'estrela',      nome: 'Broche de estrela',    slot: 'peito',   emoji: '⭐', cor: '#f8e090', raro: 1, onde: ['mar', 'cidade'] },
];
export const ROUPA_POR_ID = Object.assign(Object.create(null), Object.fromEntries(ROUPAS.map(r => [r.id, r])));

export function sortearRoupa(onde, aleatorio = Math.random, jaTem = []) {
  const lista = ROUPAS.filter(r => r.onde.includes(onde) && !jaTem.includes(r.id)); if (!lista.length) return null;
  const pesos = lista.map(r => (r.raro === 0 ? 5 : r.raro === 1 ? 2.5 : 1)), tot = pesos.reduce((a, b) => a + b, 0); let t = aleatorio() * tot;
  for (let i = 0; i < lista.length; i++) { t -= pesos[i]; if (t <= 0) return lista[i]; } return lista[lista.length - 1];
}
export function ganharRoupa(x, id) { if (!ROUPA_POR_ID[id]) return { ok: false, texto: 'Essa peça não existe.' }; if (x.guardaRoupa.includes(id)) return { ok: false, texto: 'Já tenho essa.' }; x.guardaRoupa.push(id); return { ok: true, texto: `Ganhei: ${ROUPA_POR_ID[id].nome}!`, roupa: ROUPA_POR_ID[id] }; }
export function vestir(x, id) {
  const r = ROUPA_POR_ID[id]; if (!r) return { ok: false, texto: 'Essa peça não existe.' }; if (!x.guardaRoupa.includes(id)) return { ok: false, texto: 'Ainda não tenho essa peça.' };
  if (x.estagio === 'ovo') return { ok: false, texto: 'A cápsula não usa roupa.' }; x.vestido[r.slot] = id; return { ok: true, texto: `Vesti: ${r.nome}.`, roupa: r };
}
export function tirar(x, slot) { if (!Object.hasOwn(SLOTS, slot) || !x.vestido[slot]) return { ok: false, texto: 'Nada para tirar aí.' }; const id = x.vestido[slot]; delete x.vestido[slot]; return { ok: true, texto: `Tirei: ${ROUPA_POR_ID[id].nome}.` }; }
export function limparRoupas(x) {      // conserto de estado corrompido ou editado à mão
  const tem = Array.isArray(x.guardaRoupa) ? x.guardaRoupa.filter((id, i, a) => typeof id === 'string' && ROUPA_POR_ID[id] && a.indexOf(id) === i) : [];
  const vest = {}; if (x.vestido && typeof x.vestido === 'object') for (const [s, id] of Object.entries(x.vestido)) if (Object.hasOwn(SLOTS, s) && ROUPA_POR_ID[id] && ROUPA_POR_ID[id].slot === s && tem.includes(id)) vest[s] = id;
  return { guardaRoupa: tem, vestido: vest };
}
