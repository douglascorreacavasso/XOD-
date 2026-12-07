// sons.js — sons PRÓPRIOS do XODÓ (01/12/2026): um som diferente por tipo de comida, achado, pesca e luta. Sintetizados na hora (Web Audio),
// sem arquivo de som e sem copiar os do Nanomon. Cada som é uma "receita" (lista de notas/ruídos) que é testável sem placa de som.
export const RECEITAS = {
  crocante: [{ t: 'ruido', ini: 0, dur: 0.07, f: 2400, q: 1.2, v: 0.5 }, { t: 'ruido', ini: 0.1, dur: 0.07, f: 2000, q: 1.2, v: 0.45 }, { t: 'ruido', ini: 0.21, dur: 0.09, f: 1700, q: 1, v: 0.4 }],
  slurp:    [{ t: 'nota', ini: 0, dur: 0.32, f: 300, ate: 950, v: 0.28, onda: 'sine' }, { t: 'nota', ini: 0.3, dur: 0.18, f: 900, ate: 420, v: 0.2, onda: 'sine' }, { t: 'nota', ini: 0.52, dur: 0.05, f: 1200, ate: 1500, v: 0.12, onda: 'sine' }],
  doce:     [{ t: 'nota', ini: 0, dur: 0.14, f: 523, v: 0.22, onda: 'sine' }, { t: 'nota', ini: 0.11, dur: 0.14, f: 659, v: 0.22, onda: 'sine' }, { t: 'nota', ini: 0.22, dur: 0.26, f: 784, v: 0.24, onda: 'sine' }],
  fruta:    [{ t: 'nota', ini: 0, dur: 0.06, f: 600, ate: 900, v: 0.26, onda: 'triangle' }, { t: 'nota', ini: 0.09, dur: 0.1, f: 900, ate: 1200, v: 0.24, onda: 'triangle' }],
  splash:   [{ t: 'ruido', ini: 0, dur: 0.28, f: 900, q: 0.6, v: 0.4, ate: 250 }, { t: 'nota', ini: 0.18, dur: 0.1, f: 700, ate: 400, v: 0.16, onda: 'sine' }],
  gole:     [{ t: 'nota', ini: 0, dur: 0.12, f: 220, ate: 120, v: 0.3, onda: 'sine' }, { t: 'nota', ini: 0.16, dur: 0.1, f: 190, ate: 110, v: 0.24, onda: 'sine' }],
  ding:     [{ t: 'nota', ini: 0, dur: 0.5, f: 880, v: 0.22, onda: 'sine' }, { t: 'nota', ini: 0, dur: 0.35, f: 1320, v: 0.1, onda: 'sine' }],
  robo:     [{ t: 'nota', ini: 0, dur: 0.07, f: 440, v: 0.16, onda: 'square' }, { t: 'nota', ini: 0.09, dur: 0.07, f: 660, v: 0.16, onda: 'square' }, { t: 'nota', ini: 0.18, dur: 0.12, f: 880, v: 0.16, onda: 'square' }],
  plim:     [{ t: 'nota', ini: 0, dur: 0.12, f: 1175, v: 0.2, onda: 'sine' }, { t: 'nota', ini: 0.1, dur: 0.3, f: 1568, v: 0.2, onda: 'sine' }],
  fisgada:  [{ t: 'nota', ini: 0, dur: 0.08, f: 500, ate: 1400, v: 0.24, onda: 'triangle' }, { t: 'ruido', ini: 0.05, dur: 0.14, f: 1500, q: 2, v: 0.2 }],
  golpe:    [{ t: 'nota', ini: 0, dur: 0.12, f: 180, ate: 60, v: 0.4, onda: 'sawtooth' }, { t: 'ruido', ini: 0, dur: 0.1, f: 900, q: 0.8, v: 0.35 }],
  chiado:   [{ t: 'ruido', ini: 0, dur: 0.22, f: 3000, q: 0.7, v: 0.25, ate: 800 }],
  vitoria:  [{ t: 'nota', ini: 0, dur: 0.12, f: 523, v: 0.22, onda: 'square' }, { t: 'nota', ini: 0.12, dur: 0.12, f: 659, v: 0.22, onda: 'square' }, { t: 'nota', ini: 0.24, dur: 0.12, f: 784, v: 0.22, onda: 'square' }, { t: 'nota', ini: 0.36, dur: 0.3, f: 1046, v: 0.24, onda: 'square' }],
  derrota:  [{ t: 'nota', ini: 0, dur: 0.2, f: 392, v: 0.22, onda: 'triangle' }, { t: 'nota', ini: 0.2, dur: 0.2, f: 330, v: 0.22, onda: 'triangle' }, { t: 'nota', ini: 0.4, dur: 0.35, f: 262, v: 0.22, onda: 'triangle' }],
  roupa:    [{ t: 'ruido', ini: 0, dur: 0.12, f: 1200, q: 0.5, v: 0.2 }, { t: 'nota', ini: 0.1, dur: 0.12, f: 740, v: 0.14, onda: 'sine' }],
  passo:    [{ t: 'nota', ini: 0, dur: 0.05, f: 140, ate: 90, v: 0.25, onda: 'sine' }],
};
// categoria da comida → som (cada tipo de comida soa de um jeito)
export const SOM_DA_CATEGORIA = { frutas: 'fruta', verduras: 'fruta', carnes: 'crocante', peixes: 'splash', massas: 'crocante', lanches: 'crocante', brasileiros: 'gole', mundo: 'ding', doces: 'doce', laticinios: 'gole', bebidas: 'slurp', petiscos: 'crocante', cafe: 'ding', sopas: 'gole', robo: 'robo' };
export function somDaComida(categoria) { return Object.hasOwn(SOM_DA_CATEGORIA, categoria) ? SOM_DA_CATEGORIA[categoria] : 'robo'; }

let ctx = null; export const estado = { ligado: true };
function ac() { if (typeof window === 'undefined') return null; if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
export function tocar(nome, volume = 1) {
  if (!estado.ligado || !Object.hasOwn(RECEITAS, nome)) return false; const a = ac(); if (!a) return false; const t0 = a.currentTime + 0.01;
  for (const r of RECEITAS[nome]) {
    const g = a.createGain(), ini = t0 + r.ini, fim = ini + r.dur; g.gain.setValueAtTime(0.0001, ini); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, r.v * volume), ini + Math.min(0.02, r.dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, fim); g.connect(a.destination);
    if (r.t === 'nota') { const o = a.createOscillator(); o.type = r.onda || 'sine'; o.frequency.setValueAtTime(r.f, ini); if (r.ate) o.frequency.exponentialRampToValueAtTime(r.ate, fim); o.connect(g); o.start(ini); o.stop(fim + 0.02); }
    else { const n = Math.floor(a.sampleRate * r.dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(r.f, ini); if (r.ate) f.frequency.exponentialRampToValueAtTime(r.ate, fim); f.Q.value = r.q || 1; s.connect(f); f.connect(g); s.start(ini); s.stop(fim + 0.02); }
  }
  return true;
}
