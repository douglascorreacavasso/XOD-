// corpos.js — guarda-roupa de CORPOS do XODÓ (06/12/2026): o mesmo bichinho com corpo de bichinho, meio bicho/meio robô, robô ou humanoide (forma do Nerael).
// Pedido do doug (via coordenador): "corpos meio bichinho meio robô" e "forma humanoide do Nerael". Lógica pura (sem tela), testável em Node.
// A forma (evolução) continua mandando nas CORES e no tamanho; o estilo troca o jeito do corpo (orelhas, rabinho, antena, visor, juntas, pernas…).
export const ESTILOS = {
  padrao:    { nome: 'Do jeito da forma',        emoji: '🧬', desc: 'O corpo que a evolução desenhou, sem mudar nada.', sobre: {} },
  bichinho:  { nome: 'Bichinho',                 emoji: '🐾', desc: 'Fofinho: orelhas, patinhas e rabinho; sem partes de robô.', sobre: { orelhas: true, pes: true, cauda: true, bracos: true, pernas: false, rodas: false, esteira: false, antena: false, fones: false, base: false } },
  meio:      { nome: 'Meio bicho, meio robô',    emoji: '🤖', desc: 'Orelhas e rabinho de bicho com antena e fones de robô.', sobre: { orelhas: true, cauda: true, pes: true, bracos: true, antena: true, fones: true, pernas: false, rodas: false, esteira: false } },
  robo:      { nome: 'Robô',                     emoji: '⚙️', desc: 'Cabeça de tela, antena, braços de junta e rodas.', sobre: { tipo: 'tv', antena: true, bracos: true, rodas: true, pes: false, pernas: false, esteira: false, orelhas: false, cauda: false } },
  humanoide: { nome: 'Humanoide (corpo Nerael)', emoji: '🧍', desc: 'Cabeça com rosto na tela, tronco, braços e pernas; auréola e luz no peito.', sobre: { tipo: 'humanoide', aura: true, antena: false, fones: false, orelhas: false, cauda: false, rodas: false, esteira: false, base: false, pes: false, pernas: false } },
};
export const TIPOS_VALIDOS = new Set(['ovo', 'bola', 'redonda', 'caixa', 'tv', 'humanoide', 'modelo']);
// Corpos da FÁBRICA (06/12/2026): 48 formatos × variações + combinações modulares (baixo × cima). Dados em corpos_v2.js (gerado).
import { CORPOS_V2 } from './corpos_v2.js';
export const MODELOS = CORPOS_V2;
export const MODELO_POR_ID = Object.fromEntries(CORPOS_V2.map(c => [c.id, c]));
export const ehModelo = (e) => typeof e === 'string' && Object.hasOwn(MODELO_POR_ID, e);
export const estiloValido = (e) => (typeof e === 'string' && (Object.hasOwn(ESTILOS, e) || ehModelo(e)) ? e : 'padrao');
export const nomeDoEstilo = (e) => (ehModelo(e) ? MODELO_POR_ID[e].nome : (ESTILOS[estiloValido(e)] || ESTILOS.padrao).nome);

// devolve o corpo (parâmetros do 3D) com o estilo aplicado; o ovo nunca muda de estilo
export function corpoEfetivo(corpo, estilo) {
  const base = { ...corpo }; if (!corpo || corpo.tipo === 'ovo') return base;
  if (ehModelo(estilo)) { // corpo da fábrica: só mantém cor, detalhe, rosto e tamanho da evolução; o formato vem do modelo
    return { tipo: 'modelo', modelo: estilo, tam: Math.max(55, Math.min(130, (corpo.tam || 70) * 0.95)), cor: corpo.cor, cor2: corpo.cor2, rosto: corpo.rosto };
  }
  const e = ESTILOS[estiloValido(estilo)]; const r = { ...base, ...e.sobre };
  for (const k of Object.keys(r)) if (r[k] === false) delete r[k];
  if (r.tipo === 'humanoide') r.tam = Math.max(60, Math.min(150, (corpo.tam || 70) * 0.95));
  return r;
}

// Perfil do corpo efetivamente renderizado: mesma prioridade de formas.js.
// Grupos identificados são componentes instalados, não necessariamente usados ao caminhar.
export function perfilCorporal(corpo,estilo){
 const p=corpoEfetivo(corpo,estilo);if(p.tipo==='ovo')return {loco:'nenhuma',extras:[]};
 if(p.tipo==='modelo'){const m=MODELO_POR_ID[p.modelo];if(m)return {loco:m.loco,extras:[...new Set(Object.values(m.grupos||{}).map(g=>g.anim).filter(a=>['roda','perna','braco','garra'].includes(a)))]};}
 const loco=p.tipo==='humanoide'||p.pernas||p.pes?'pernas':p.rodas?'rodas':p.esteira?'esteira':p.base?'abstrata':'abstrata';
 return {loco,extras:p.bracos||p.tipo==='humanoide'?['braco']:[]};
}
