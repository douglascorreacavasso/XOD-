// percursos.js — análise de PERCURSOS dos mundos do XODÓ Studio (06/12/2026). Lógica pura (Node e navegador), sem tela.
// O GPT admitiu: "não está provado que todos os percursos dão para terminar". Aqui se mede o que dá para medir só pela geometria:
// a partir do ponto de nascimento, quanta superfície caminhável o bichinho alcança (andando, subindo degraus e rampas, e com pulo),
// e se o portal/saída e os objetos de regra ficam ao alcance. É uma conferência geométrica de conectividade, NÃO uma prova de jogo:
// não simula física, mecanismos móveis (labirintos vivos, plataformas que embarcam) nem enigmas.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const PARAMS = { passo: 0.5, degrau: 0.6, pulo: 1.3, queda: 3, vao: 2, altura: 1.8, folga: 0.2 };      // vão: largura máxima de um salto (unidades)

// piece: { type, x, y, z, w, h, d, rot }  (y = base da peça; x,z = centro; unidades Xodó)
function normalizar(o) {
  const w = +o.w, h = +o.h, d = +o.d, x = +o.x, y = +o.y, z = +o.z; if (![w, h, d, x, y, z].every(Number.isFinite)) return null;
  const girar = Math.abs((+o.rot || 0) % 180) === 90; return { tipo: String(o.type || 'box'), x, y, z, w: girar ? d : w, h, d: girar ? w : d, inv: Math.abs(+o.rot || 0) % 360 === 180, nome: o.name || '', livre: !!(o.rule && o.rule.solid === false), regra: !!(o.rule || o.knowledge || o.creature || o.economy) && !(o.rule && o.rule.action === 'light') };      // luzes são enfeite, não recompensa
}
const cobre = (p, px, pz) => Math.abs(px - p.x) <= p.w / 2 + 1e-9 && Math.abs(pz - p.z) <= p.d / 2 + 1e-9;
// obstáculo: a peça encosta em QUALQUER parte da célula (paredes finas de 0,25 não escapam entre os centros das células)
const encosta = (p, px, pz, m) => Math.abs(px - p.x) <= p.w / 2 + m && Math.abs(pz - p.z) <= p.d / 2 + m;
// altura do topo de uma peça num ponto (ou null se a peça não é caminhável ali)
function topo(p, px, pz) {
  if (!cobre(p, px, pz)) return null;
  if (p.tipo === 'sphere' || p.tipo === 'cone') return null;                    // não se caminha em cima
  if (p.tipo === 'ramp' || p.tipo === 'tri') { let t = (px - p.x + p.w / 2) / (p.w || 1); if (p.inv) t = 1 - t; return p.y + lim(t, 0, 1) * p.h; }
  if (p.tipo === 'cylinder' || p.tipo === 'hexprism') { const r = p.w / 2, dx = px - p.x, dz = pz - p.z; if (dx * dx + dz * dz > r * r) return null; }
  return p.y + p.h;
}
export function analisarMundo(mundo, params = {}) {
  const P = { ...PARAMS, ...params }; const area = +mundo.area || 30, objs = (mundo.objects || []).map(normalizar).filter(Boolean);
  if (!objs.length) return { ok: false, motivo: 'mundo sem peças' };
  const sp = (mundo.portal && mundo.portal.spawn) || { x: 0, z: 0, y: 0 }; const n = Math.max(2, Math.round(area / P.passo)), meio = area / 2;
  const xAt = i => -meio + (i + 0.5) * P.passo, idx = v => lim(Math.floor((v + meio) / P.passo), 0, n - 1);
  // superfícies por célula: lista de alturas de topo livres (sem nada em cima na altura do corpo)
  const geo = objs.filter(p => !p.livre);      // gatilhos (baús, livros, criaturas, luzes: rule.solid=false) não bloqueiam nem servem de chão
  const sup = new Array(n * n);
  for (let ix = 0; ix < n; ix++) for (let iz = 0; iz < n; iz++) {
    const px = xAt(ix), pz = xAt(iz), alturas = [];
    for (const p of geo) { const t = topo(p, px, pz); if (t !== null) alturas.push(t); }
    alturas.sort((a, b) => a - b); const livres = [];
    for (const t of alturas) {
      if (livres.length && Math.abs(livres[livres.length - 1] - t) < 0.05) continue;
      let bloqueada = false;
      for (const p of geo) { if (!encosta(p, px, pz, P.passo / 2 - 1e-6) || p.tipo === 'ramp') continue; const lim0 = cobre(p, px, pz) ? P.folga : P.degrau;      // peça ao lado só bloqueia se for alta demais para pisar (degrau); peça EM CIMA da célula bloqueia acima da folga
        if (p.y < t + P.altura && p.y + p.h > t + lim0 && !(Math.abs(p.y + p.h - t) < 0.05)) { bloqueada = true; break; } }
      if (!bloqueada) livres.push(t);
    }
    sup[ix * n + iz] = livres;
  }
  const alcanca = (maxDelta, raio = 1, queda = maxDelta) => {
    const vis = new Map(), fila = []; const ini = idx(sp.x || 0), iniz = idx(sp.z || 0), lista = sup[ini * n + iniz]; if (!lista || !lista.length) return { vis, celulas: 0 };
    let melhor = 0, md = 1e9; for (let k = 0; k < lista.length; k++) { const d = Math.abs(lista[k] - (sp.y || 0)); if (d < md) { md = d; melhor = k; } }
    const chave = (ix, iz, k) => (ix * n + iz) * 8 + k; vis.set(chave(ini, iniz, melhor), 1); fila.push([ini, iniz, melhor]);
    while (fila.length) {
      const [ix, iz, k] = fila.pop(), h = sup[ix * n + iz][k];
      for (let dx = -raio; dx <= raio; dx++) for (let dz = -raio; dz <= raio; dz++) {
        if ((!dx && !dz) || dx * dx + dz * dz > raio * raio) continue;
        const jx = ix + dx, jz = iz + dz; if (jx < 0 || jz < 0 || jx >= n || jz >= n) continue; const L = sup[jx * n + jz]; if (!L) continue;
        for (let m = 0; m < L.length && m < 8; m++) { const dh = L[m] - h; if (dh <= maxDelta && -dh <= queda) { const c = chave(jx, jz, m); if (!vis.has(c)) { vis.set(c, 1); fila.push([jx, jz, m]); } } }
      }
    }
    return { vis, celulas: vis.size };
  };
  let total = 0; for (const L of sup) total += L ? L.length : 0;
  const a = alcanca(P.degrau, 1, P.degrau), b = alcanca(P.pulo, Math.round(P.vao / P.passo), P.queda);
  const pontoAlcancado = (res, px, pz, py) => { const ix = idx(px), iz = idx(pz), L = sup[ix * n + iz]; if (!L) return false; for (let k = 0; k < L.length; k++) if (res.vis.has((ix * n + iz) * 8 + k) && Math.abs(L[k] - py) < P.pulo + 0.5) return true; return false; };
  const porta = mundo.portal || null, regras = objs.filter(o => o.regra);
  const regraAlc = (res) => regras.filter(o => pontoAlcancado(res, o.x, o.z, o.livre ? o.y : o.y + o.h)).length;
  return { ok: true, id: mundo.id, nome: mundo.name, area, pecas: objs.length, superficies: total, spawnLivre: a.celulas > 0,
    andando: { celulas: a.celulas, fracao: +(a.celulas / Math.max(1, total)).toFixed(3) }, comPulo: { celulas: b.celulas, fracao: +(b.celulas / Math.max(1, total)).toFixed(3) },
    objetosDeRegra: { total: regras.length, alcancaveisAndando: regraAlc(a), alcancaveisComPulo: regraAlc(b), naoAlcancadosAndando: regras.filter(o => !pontoAlcancado(a, o.x, o.z, o.livre ? o.y : o.y + o.h)).map(o => o.nome + '@' + o.x.toFixed(1) + ',' + o.z.toFixed(1)).slice(0, 12) }, portal: porta ? { x: porta.x, z: porta.z } : null,
    alturaMaxima: +Math.max(...objs.map(o => o.y + o.h)).toFixed(2) };
}
// classificação para o relatório: o que importa é alcançar os OBJETOS DE REGRA (recompensas, baús, criaturas, saída); sem eles, vale a superfície alcançada.
// (Mundos de travessia suspensa têm chão inalcançável por desenho: contar só a superfície os acusaria sem motivo.)
export function classificar(r) {
  if (!r.ok) return 'sem_dados'; if (!r.spawnLivre) return 'nascimento_preso';
  const R = r.objetosDeRegra;
  if (R && R.total >= 3) { const fa = R.alcancaveisAndando / R.total, fp = R.alcancaveisComPulo / R.total; if (fa >= 0.6) return 'bom'; if (fp >= 0.6) return 'precisa_pular'; if (fp >= 0.2) return 'parcial'; return 'isolado'; }
  if (r.andando.fracao >= 0.5) return 'bom'; if (r.comPulo.fracao >= 0.5) return 'precisa_pular'; if (r.comPulo.fracao >= 0.15) return 'parcial'; return 'isolado';
}
