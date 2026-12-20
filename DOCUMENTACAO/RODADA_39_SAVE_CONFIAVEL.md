# Rodada 39 — Gravação confiável do save (20/12/2026)

Base: v6-p0-integracao em eb10d88 (rodada 38). Branch: `v6-r39-save-confiavel`.

## O que estava frágil

1. `salvarEstado()` em `app.js` tentava gravar uma vez e, se falhasse (espaço cheio, modo privado, rede), só escrevia "não salvou: ..." na tela. O progresso ficava apenas na memória e se perdia ao fechar.
2. Só havia gravação em `beforeunload`. Em celular, aba escondida e `pagehide` não são `beforeunload`; o intervalo de 20 s podia ser o último salvamento antes de o sistema matar a aba.
3. Duas abas abertas gravavam o mesmo save sem aviso.
4. No celular (sem servidor), o save inteiro ia para `localStorage` (limite típico ~5 MB por origem; quando estoura, `setItem` lança exceção). Ao atingir o limite, todo salvamento futuro falha.
5. `CELULAR/app.js` está de 15/12 (fa0cb53) — atrás de `PROGRAMA/web/app.js` (rodada 37, 17/12). Constatado pela data do último commit de cada arquivo; não foi regenerado nesta rodada para não misturar mudanças.

## O que foi feito

| Arquivo | Mudança |
|---|---|
| `PROGRAMA/web/save_confiavel_v6.js` | **Novo.** Fila de gravação pura: uma gravação por vez; instantâneo mais novo nunca é perdido; falha repete com espera crescente (2 s, 4 s, 8 s…) até 5 tentativas; nunca rejeita; `descarregar()` para sair da página. |
| `PROGRAMA/web/trava_abas_v6.js` | **Novo.** Eleição de aba: só uma grava a cada 15 s enquanto dá sinal (renovação a cada 5 s); expirou, outra assume; quem sai libera. Sem `localStorage` (modo privado), age como dona para não travar o jogo. |
| `PROGRAMA/web/app.js` | `salvarEstado()` passa pela fila e devolve `true/false` (contrato anterior preservado). Removida a cópia de trabalho repetida; `_instantaneo()` captura o estado. `pagehide` e `visibilitychange` disparam gravação. Aviso visual quando outra aba está ativa; ao assumir, recarrega para pegar o save mais novo. |
| `CELULAR/app.js` | Mesmas duas mudanças (linha antiga de `salvarEstado`, sem `return`), sem regenerar o resto do arquivo. |
| `PROGRAMA/build_celular.py` | `FALLBACK` do celular: grava em `localStorage` **e** em IndexedDB (`xodo_v6/estados`) com envelope `{__xodo:1,t,d}`; leitura escolhe a cópia mais nova; save antigo (texto cru) continua valendo; mensagens distintas para espaço cheio e modo privado. |
| `CELULAR/nucleo/aprendizado.js` | Mesmo bloco do `FALLBACK` aplicado ao arquivo gerado que roda no GitHub Pages. |
| `PROGRAMA/ferramentas/testes_v6_save_confiavel.mjs` | **Novo.** 1.025 verificações: gravação única por vez, coalescência do instantâneo mais novo, repetição com espera, desistência após o teto, 1.000 ciclos aleatórios, trava de abas (livre/outra/expirada/liberação/sem armazenamento). |
| `.github/workflows/ci.yml` | **Novo.** CI roda `testes_regras.mjs 2000`, `testes_v6_ida_portal.mjs` e `testes_v6_save_confiavel.mjs` a cada push. Não regenera `CELULAR/` porque `_COMUM/_NUCLEO_ROBOS` não está neste repositório. |

## Verificação executada (bancada Node)

- `node PROGRAMA/ferramentas/testes_v6_save_confiavel.mjs` → `{ checks: 1025 }`
- `node PROGRAMA/ferramentas/testes_v6_ida_portal.mjs` → `{ checks: 15000 }`
- `node PROGRAMA/ferramentas/testes_regras.mjs 2000` → `{"passou":114,"falhas":0,"ciclos":2000,"erros_no_ataque":0}`

## Limites (não declarados concluídos)

- Não houve execução em navegador (nem celular): IndexedDB, `pagehide`, `visibilitychange` e o aviso de aba única não foram vistos rodando.
- `CELULAR/app.js` continua defasado em relação a `PROGRAMA/web/app.js` (rodadas 37–38 não entraram nele). Regerar exige `python PROGRAMA/build_celular.py` com `_COMUM/_NUCLEO_ROBOS` presente — não está neste repositório.
- O teste de `build_celular.py`/`FALLBACK` é de presença de código; não simula IndexedDB.
- `CELULAR/app.js` antigo não tinha `return true` em `salvarEstado`; agora tem, mas os chamadores daquela versão não usam o retorno.
