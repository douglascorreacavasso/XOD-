// trava_abas_v6.js — eleição da aba que pode gravar o save do XODÓ (rodada 39).
// Pura: recebe ler/gravar/remover (localStorage, em produção) e o relógio; testável no Node.
// Regras: sem trava ou trava expirada (dono sem sinal há validadeMs) qualquer aba pode assumir;
// com trava viva de outra aba, esta só lê. Quem sai libera a própria trava.

export function criarTravaAbas({ ler, gravar, remover, agora = () => Date.now(), id, validadeMs = 15000 } = {}) {
  if (typeof ler !== 'function' || typeof gravar !== 'function' || !id) throw new TypeError('criarTravaAbas: ler, gravar e id são obrigatórios');

  function lerTrava() { try { const l = ler(); return (l && typeof l === 'object' && l.id) ? l : null; } catch (e) { return null; } }

  function estado() {
    const l = lerTrava(), t = agora();
    if (!l) return 'livre';
    if (l.id === id) return 'minha';
    const vistoEm = Number(l.vistoEm);
    if (!Number.isFinite(vistoEm) || t - vistoEm >= validadeMs) return 'expirada';
    return 'outra';
  }

  function renovar() {
    if (estado() === 'outra') return false;
    try { gravar({ id, vistoEm: agora() }); } catch (e) { /* sem armazenamento: age como dona */ }
    return true;
  }

  function liberar() {
    const l = lerTrava();
    if (l && l.id === id && typeof remover === 'function') { try { remover(); } catch (e) {} }
  }

  return { estado, renovar, liberar, souDona: () => estado() !== 'outra' };
}

// Web Locks (quando o navegador tem) é a eleição de verdade: uma aba recebe a trava; a outra recebe null.
// Devolve null se não houver Web Locks (navegador antigo ou contexto sem HTTPS) — aí vale a trava por localStorage.
export async function pedirLideranca({ locks = (typeof globalThis !== 'undefined' && globalThis.navigator && globalThis.navigator.locks) || null, nome = 'xodo_save_v6' } = {}) {
  if (!locks || typeof locks.request !== 'function') return null;
  let liberar, obtido;
  const portao = new Promise((r) => { liberar = r; });
  const pronto = new Promise((r) => { obtido = r; });
  let tarefa;
  try {
    tarefa = locks.request(nome, { mode: 'exclusive', ifAvailable: true }, async (lock) => { obtido(!!lock); if (lock) await portao; });
  } catch (e) { return null; }
  Promise.resolve(tarefa).catch(() => obtido(false));
  const lider = await pronto;
  return { lider, liberar: () => { try { liberar(); } catch (e) {} return Promise.resolve(tarefa).catch(() => {}); } };
}
