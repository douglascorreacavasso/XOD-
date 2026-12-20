# Rodada 40 — Celular em dia, liderança por Web Locks e CI que confere (20/12/2026)

Base: `v6-r39-save-confiavel` (a8ca102). Mesmo branch.

## Problemas encontrados depois da rodada 39

1. **`CELULAR/app.js` importava `./save_confiavel_v6.js` e `./trava_abas_v6.js`, que não existiam na pasta `CELULAR/`.** O build quebrava.
2. A trava de abas por `localStorage` tem corrida: duas abas abertas no mesmo instante leem "livre" e as duas se julgam donas até a próxima renovação (5 s).
3. `PROGRAMA/build_celular.py` só rodava com a pasta `_COMUM/_NUCLEO_ROBOS/web`, que **não está no repositório**. Por isso o `CELULAR/` ficou parado em 15/12 (`fa0cb53`) enquanto `PROGRAMA/web/` já estava na rodada 38 — o jogo publicado no GitHub Pages não recebia as rodadas 37 e 38.
4. Nada no CI avisava quando `CELULAR/` e `PROGRAMA/web/` divergiam.

## O que foi feito

| Arquivo | Mudança |
|---|---|
| `PROGRAMA/web/trava_abas_v6.js` | **Novo:** `pedirLideranca()` usa a API Web Locks (`navigator.locks.request(nome,{ifAvailable:true})`) — o próprio navegador entrega a trava a uma aba e `null` à outra. Sem Web Locks (navegador antigo / contexto sem HTTPS), devolve `null` e vale a trava por `localStorage` da rodada 39. |
| `PROGRAMA/web/app.js` e `CELULAR/app.js` | `_possoGravar()` consulta a liderança (Web Locks) e, se não houver, a trava por abas. Aviso na tela e recarregamento quando a aba deixa de ser dona continuam. `pagehide` libera a liderança; `pageshow` (bfcache) pede de novo. |
| `PROGRAMA/build_celular.py` | Quando `_COMUM` não existe, usa `CELULAR/nucleo` (já transformado) copiado para uma pasta temporária; `aprendizado.js` já transformado é copiado como está. **O build agora roda num clone do repositório.** |
| `CELULAR/` (regenerado) | `CELULAR/` refeito a partir de `PROGRAMA/web` pelo build: 293 arquivos. `CELULAR/app.js` deixou de ser o de 15/12 e agora é o `app.js` atual (rodada 40) — as rodadas 37 e 38 chegam ao jogo publicado. Novos: `save_confiavel_v6.js`, `trava_abas_v6.js`, `ambiente_v6.js`, `ida_portal_v6.js` e os demais módulos `*_v6.js` que faltavam. `index.html` da raiz regerado (285 arquivos, 19,9 MB). |
| `PROGRAMA/ferramentas/conferir_celular.mjs` | **Novo.** Compara cada `.js/.html/.css` de `PROGRAMA/web` com `CELULAR/` depois das trocas de caminho do build; sai com código 1 se divergir. |
| `.github/workflows/ci.yml` | Passou a rodar também `node --input-type=module --check` em `PROGRAMA/web/app.js` e `CELULAR/app.js`, e `conferir_celular.mjs`. |
| `PROGRAMA/ferramentas/testes_v6_save_confiavel.mjs` | Bloco de Web Locks com `locks` simulado: primeira aba líder, segunda recebe `null`, liberar permite a outra, sem Web Locks devolve `null`, erro síncrono devolve `null`, promessa rejeitada vira aba só leitura. |

## Verificação executada (bancada Node, sandbox Linux)

- `node PROGRAMA/ferramentas/testes_v6_save_confiavel.mjs` → `{ checks: 1031 }`
- `node --input-type=module --check < PROGRAMA/web/app.js` e `< CELULAR/app.js` → sem erro de sintaxe
- `python3 PROGRAMA/build_celular.py` → `nucleo: usando a copia do proprio repositorio (CELULAR/nucleo)`; `CELULAR pronto: ... (293 arquivos)`; `index.html da raiz: 285 arquivos, 19.9 MB para pré-carregar`
- `node PROGRAMA/ferramentas/conferir_celular.mjs` → `celular: 70 iguais, 0 diferentes`

## Decisão sobre o celular

**Não precisa mais ficar de lado por causa do build; fica congelado só na homologação em aparelho real.** Com o build autossuficiente, `CELULAR/` é regenerável a partir do repositório a qualquer momento, e o CI agora acusa se divergir. O que continua pendente e pode esperar: ver o jogo rodando num celular de verdade (fechar a aba pelo "recente", reabrir, duas abas, Web Locks em iOS) — isso é homologação, não desenvolvimento. Enquanto isso, cada rodada segue em `PROGRAMA/web` e roda `python PROGRAMA/build_celular.py` antes do commit.

## Limites (não declarados concluídos)

- Nada disto foi visto rodando em navegador: Web Locks, `pagehide`/`pageshow` e o aviso de aba única seguem testados só em lógica.
- O `CELULAR/` regenerado contém as rodadas 37–40, mas não foi aberto em celular nem em Chromium nesta rodada.
- Os arquivos da raiz `index.html` e de `CELULAR/` são gerados: não editar à mão.
- Continua valendo: `?forma=` não grava; a versão `main` publicada no GitHub Pages não é alterada por este branch.
