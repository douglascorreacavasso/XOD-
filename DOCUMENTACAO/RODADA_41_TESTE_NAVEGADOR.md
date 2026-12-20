# Rodada 41 — Save provado em Chromium de verdade (20/12/2026)

Base: `v6-r39-save-confiavel` (012d38e). Mesmo branch.

Até aqui o save das rodadas 39/40 só tinha passado em bancada Node. Esta rodada põe um teste de **navegador de verdade** rodando no CI, sobre a pasta `CELULAR/` — a mesma que o GitHub Pages publica.

## O que foi feito

| Arquivo | Mudança |
|---|---|
| `PROGRAMA/ferramentas/testes_navegador_save_v6.mjs` | **Novo.** Sobe um servidor estático da pasta `CELULAR/`, abre o jogo no Chromium headless (WebGL por software), e verifica 10 pontos (lista abaixo). Grava `PROGRAMA/SAIDA/navegador-save.json`. |
| `PROGRAMA/web/app.js` (e `CELULAR/app.js` gerado) | `window.__xodo.salvar = salvarEstado` — o gancho de teste que já existe (`__xodo`/`__pronto`) ganhou o `salvar`, para o teste chamar a gravação real sem esperar o intervalo de 20 s. Só leitura/uso em teste; nada no jogo muda. |
| `.github/workflows/ci.yml` | Job `navegador-save` em `ubuntu-24.04`: instala `playwright@1.62.1` + Chromium e roda o teste; publica o JSON como artefato (`evidencia-navegador-save`). |

## As 10 verificações (todas passaram no sandbox Linux)

1. O jogo `CELULAR/` abriu no Chromium (WebGL por software).
2. Save antigo em texto cru (formato anterior ao envelope) continua sendo lido — nome e saldo 233 preservados.
3. `__xodo.salvar()` devolveu `true`.
4. `localStorage['xodo_xodo']` virou envelope `{__xodo:1, t, d}` com saldo 777.
5. IndexedDB `xodo_v6` → loja `estados` → chave `xodo_xodo` tem o mesmo saldo 777.
6. Recarregar a página mantém 777.
7. Apagando o `localStorage`, o jogo recupera 777 do IndexedDB.
8. Forçando `Storage.prototype.setItem` a lançar `QuotaExceededError`: `salvar()` continua `true`; IndexedDB recebe 888; o `localStorage` não muda (a exceção é respeitada) e não há promessa rejeitada.
9. Recarregando depois da cota estourada: 888 vindo do IndexedDB.
10. Segunda aba: mostra o aviso `#avisoAba` ("só leitura") e `salvar()` devolve `false`; a primeira aba continua gravando (999) depois que a segunda fecha.
11. Nenhuma exceção JavaScript na página (`pageerror` = 0).

Saída: `{"checks":10,"erros":0,"falha":null}` (o "checks" do JSON é a contagem de marcos; as asserções internas são mais).

## O que foi observado no sandbox

- Chromium `151.0.7922.34` (headless shell), Playwright 1.62.1, Node 22.
- Os 3 pedidos 404 (`/api/estado/ler`, `/api/ping`, `/api/estado/gravar`) são esperados: sem servidor, o jogo cai no armazenamento do navegador — é o caminho testado.
- `python3 PROGRAMA/build_celular.py` → 293 arquivos; `conferir_celular.mjs` → 70 iguais, 0 diferentes.
- `testes_v6_save_confiavel.mjs` → 1031 verificações.

## Limites (não declarados concluídos)

- É Chromium headless com WebGL por software, não celular físico: Safari/iOS (ITP 7 dias, Web Locks, IndexedDB) continua sem medição.
- O teste não joga: não toca em carinho/comida nem atravessa a porta. Ele exercita a gravação/leitura do save.
- O job `navegador-save` no GitHub Actions estava sendo criado nesta rodada; o resultado do CI é a confirmação final.
