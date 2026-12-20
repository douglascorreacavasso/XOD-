// save_confiavel_v6.js — fila de gravação confiável do XODÓ (rodada 39).
// Lógica pura (sem DOM e sem timers reais): recebe gravar/agendar/cancelar para rodar igual no jogo e no Node.
//
// Contrato:
//  - pedir(instantaneo): guarda o instantâneo mais recente e tenta gravar AGORA; uma gravação por vez.
//    Devolve Promise<{ok:boolean, erro?:string}> — nunca rejeita.
//  - Se a gravação falhar: mantém o instantâneo pendente e tenta de novo com espera crescente
//    (esperaBaseMs * 2^(n-1)) até maxTentativas. Um pedido novo reinicia o ciclo.
//  - Se chegar um pedido durante uma gravação, o mais novo NUNCA é perdido: grava em seguida.
//  - descarregar(): dispara a gravação pendente sem esperar (pagehide/visibilitychange).
//  - estado(): {pendente, gravando, tentativas, ultimoErro, ultimoSucessoEm, gravacoes}.

export function criarFilaSave({ gravar, agendar = (fn, ms) => setTimeout(fn, ms), cancelar = (t) => clearTimeout(t), agora = () => Date.now(), aoMudar = () => {}, esperaBaseMs = 2000, maxTentativas = 5 } = {}) {
  if (typeof gravar !== 'function') throw new TypeError('criarFilaSave: gravar é obrigatório');
  let pendente = null, temporizador = null, corrente = null, tentativas = 0, ultimoErro = null, ultimoSucessoEm = 0, gravacoes = 0;

  const estado = () => ({ pendente: pendente !== null, gravando: !!corrente, tentativas, ultimoErro, ultimoSucessoEm, gravacoes });

  function limpar() { if (temporizador !== null) { cancelar(temporizador); temporizador = null; } }
  function programar(ms) { limpar(); temporizador = agendar(() => { temporizador = null; executar(); }, Math.max(0, ms)); }

  function executar() {
    if (corrente) return corrente;
    if (pendente === null) return Promise.resolve({ ok: true, nada: true });
    const alvo = pendente;
    corrente = (async () => {
      try {
        await gravar(alvo);
        if (pendente === alvo) pendente = null;      // se chegou pedido mais novo durante a gravação, ele fica pendente
        tentativas = 0; ultimoErro = null; ultimoSucessoEm = agora(); gravacoes++;
        return { ok: true };
      } catch (e) {
        ultimoErro = (e && e.message) ? e.message : String(e);
        tentativas++;
        if (tentativas < maxTentativas) programar(esperaBaseMs * Math.pow(2, tentativas - 1));
        return { ok: false, erro: ultimoErro };
      }
    })();
    const p = corrente;
    p.finally(() => { if (corrente === p) corrente = null; aoMudar(estado()); });
    return p;
  }

  async function pedir(instantaneo) {
    pendente = instantaneo;
    limpar();
    tentativas = 0;
    aoMudar(estado());
    if (corrente) await corrente;                    // uma gravação por vez; ao terminar, grava o mais novo
    return executar();
  }

  function descarregar() {
    if (pendente === null) return false;
    limpar();
    executar();
    return true;
  }

  function cancelarPendencias() { limpar(); pendente = null; aoMudar(estado()); }

  return { pedir, executar, descarregar, estado, cancelarPendencias };
}
