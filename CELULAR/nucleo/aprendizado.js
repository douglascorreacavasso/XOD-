// aprendizado.js — ponte da interface com o grafo GEP do programa (formato do cérebro do Nerael).
// Escrito pelo Claude em 16/11/2026 (infraestrutura). Cada escolha (frase, reação, movimento) vira um episódio:
// nó de contexto (estado) --gera--> nó de ação. "Gostei"/"Não gostei" vira feedback que sobe ou desce o peso.
// A escolha seguinte usa esses pesos (com 15% de exploração para experimentar coisas novas).
// Se o grafo estiver fora do ar, os pesos ficam só na memória local e o programa continua funcionando.

async function api_rede(rota, dados = {}) {
  const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || ('HTTP ' + r.status));
  return j;
}

const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_.\-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 100) || 'x';

export class Aprendiz {
  constructor(programa) {
    this.programa = programa; this.pesos = {}; this.online = false; this.exploracao = 0.15;
    this.ultimoEp = null; this.fila = Promise.resolve(); this.contagem = { episodios: 0, notas: 0 };
  }
  async carregar() {
    try {
      const ping = await fetch('/api/ping').then(r => r.json());
      this.online = !!ping.aprende;
      if (!this.online) return false;
      const lista = await api('/api/gep', { acao: 'pesos', prefixo: 'ctx_' });
      for (const a of lista) {
        const ctx = a.de.split(':')[1].replace(/^ctx_/, ''), ac = a.para.split(':')[1].replace(/^acao_/, '');
        (this.pesos[ctx] ||= {})[ac] = a.peso;
      }
      return true;
    } catch (e) { this.online = false; return false; }
  }
  peso(ctx, acao) { return this.pesos[slug(ctx)]?.[slug(acao)] ?? 0.5; }
  escolher(ctx, opcoes) {
    if (!opcoes || !opcoes.length) return null;
    if (opcoes.length === 1 || Math.random() < this.exploracao) return opcoes[Math.floor(Math.random() * opcoes.length)];
    const ps = opcoes.map(o => Math.max(0.02, this.peso(ctx, typeof o === 'string' ? o : o.id)));
    let s = ps.reduce((a, b) => a + b, 0), r = Math.random() * s;
    for (let i = 0; i < opcoes.length; i++) { r -= ps[i]; if (r <= 0) return opcoes[i]; }
    return opcoes[opcoes.length - 1];
  }
  // registra que, no contexto ctx, o programa fez "acao". Devolve o id do episódio (para dar nota depois).
  episodio(ctx, acao, entrada = '', origem = 'uso_programa', extras = []) {
    const c = slug(ctx), a = slug(acao);
    (this.pesos[c] ||= {})[a] ??= 0.5;
    this.contagem.episodios++;
    const local = { ctx: c, acao: a, id: null };
    this.ultimoEp = local;
    if (!this.online) return local;
    const nos = [{ nome: 'ctx_' + c, texto: String(ctx).slice(0, 300), tipo: 'estado', camada: 'contexto' },
                 { nome: 'acao_' + a, texto: String(acao).slice(0, 300), tipo: 'acao', camada: 'acoes' },
                 ...extras.slice(0, 6)];
    this.fila = this.fila.then(() => api('/api/gep', { acao: 'episodio', entrada: String(entrada || `${ctx} -> ${acao}`).slice(0, 600), origem,
      nos, arestas: [{ de: 0, para: 1, tipo: 'gera', peso: 0.5 }] }).then(r => { local.id = r.episodio; }).catch(() => {}));
    return local;
  }
  nota(ep, nota, texto = '', origem = 'douglas_feedback') {
    ep = ep || this.ultimoEp; if (!ep) return false;
    const atual = this.pesos[ep.ctx]?.[ep.acao] ?? 0.5;
    (this.pesos[ep.ctx] ||= {})[ep.acao] = Math.max(0, atual + (nota - 0.5) * 0.2);    // mesma conta do gep.py
    this.contagem.notas++;
    if (this.online) this.fila = this.fila.then(async () => {
      for (let i = 0; i < 20 && !ep.id; i++) await new Promise(r => setTimeout(r, 50));
      if (ep.id) await api('/api/gep', { acao: 'feedback', episodio: ep.id, nota, texto, origem }).catch(() => {});
    });
    return true;
  }
  async resumo() { try { return await api('/api/gep', { acao: 'resumo' }); } catch (e) { return null; } }
}

// ---- versão celular (rodada 39): sem servidor; o estado fica no próprio navegador.
// Grava em localStorage (síncrono: sobrevive a fechar a aba) E em IndexedDB (espaço maior).
// Envelope {__xodo:1, t, d} guarda a hora; save antigo (texto cru) continua valendo.
const _XODO_DB = 'xodo_v6', _XODO_LOJA = 'estados';
let _xodoDbP = null;
function _xodoDb() {
  if (!_xodoDbP) _xodoDbP = new Promise((ok, erro) => {
    try {
      const r = indexedDB.open(_XODO_DB, 1);
      r.onupgradeneeded = () => { try { r.result.createObjectStore(_XODO_LOJA); } catch (e) {} };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => erro(r.error || new Error('banco indisponível'));
      r.onblocked = () => erro(new Error('banco bloqueado por outra aba'));
    } catch (e) { erro(e); }
  });
  return _xodoDbP;
}
function _idbLer(chave) {
  return _xodoDb().then(db => new Promise((ok, erro) => {
    try { const q = db.transaction(_XODO_LOJA, 'readonly').objectStore(_XODO_LOJA).get(chave); q.onsuccess = () => ok(q.result || null); q.onerror = () => erro(q.error); } catch (e) { erro(e); }
  }));
}
function _idbGravar(chave, valor) {
  return _xodoDb().then(db => new Promise((ok, erro) => {
    try { const t = db.transaction(_XODO_LOJA, 'readwrite'); t.oncomplete = () => ok(true); t.onerror = () => erro(t.error); t.onabort = () => erro(t.error || new Error('gravação cancelada')); t.objectStore(_XODO_LOJA).put(valor, chave); } catch (e) { erro(e); }
  }));
}
function _lerLS(chave) {
  let txt = null; try { txt = localStorage.getItem(chave); } catch (e) {}
  if (!txt) return null;
  try { const o = JSON.parse(txt); if (o && o.__xodo === 1 && typeof o.d === 'string') return { t: +o.t || 0, estado: JSON.parse(o.d) }; return { t: 0, estado: o }; } catch (e) { return null; }
}
async function _apiLocal(rota, dados) {
  const chave = 'xodo_' + String((dados && dados.slot) || 'estado').replace(/[^a-z0-9_]/gi, '').slice(0, 40);
  if (rota === '/api/estado/gravar') {
    const t = Date.now(), json = JSON.stringify(dados.estado), env = JSON.stringify({ __xodo: 1, t, d: json });
    let erroLS = null;
    try { localStorage.setItem(chave, env); } catch (e) { erroLS = e; }          // síncrono: sobrevive a fechar a aba
    let noIdb = false, erroIdb = null;
    try { await _idbGravar(chave, { t, json }); noIdb = true; } catch (e) { erroIdb = e; }
    if (erroLS && !noIdb) {
      const cheio = /quota|exceed/i.test(String(erroLS.name || '') + ' ' + String(erroLS.message || ''));
      throw new Error(cheio ? 'o navegador está sem espaço para gravar' : 'o navegador não deixou gravar (modo privado ou armazenamento bloqueado)');
    }
    return { gravado: true, local: !erroLS, idb: noIdb };
  }
  if (rota === '/api/estado/ler') {
    const a = _lerLS(chave);
    let b = null;
    try { const v = await _idbLer(chave); if (v && typeof v.json === 'string') b = { t: +v.t || 0, estado: JSON.parse(v.json) }; } catch (e) {}
    const v = (a && b) ? (b.t > a.t ? b : a) : (a || b);
    return { estado: v ? v.estado : null };
  }
  throw new Error('sem servidor (versão celular)');
}
export async function api(rota, dados = {}) { try { return await api_rede(rota, dados); } catch (e) { return _apiLocal(rota, dados); } }
