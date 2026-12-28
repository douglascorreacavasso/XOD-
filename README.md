# XODÓ V7 — incremento cumulativo R37–R38
18/12/2026 · Douglas Corrêa Cavasso · desenvolvimento assistido por ChatGPT

## Estado
Candidato de persistência experimental publicado em:
https://github.com/douglascorreacavasso/XOD-/tree/v7-r37-r38-persistencia

Base: XOD- (jogo, não Studio-XODO), commit eb10d88a2461b53d2f345370521da93f8c5c8be6, V6 R38.
R38 homologação em bancada: commit 240366ac8dabeb3da7e9be6831c37c7c9ae3a8b5.
R39 candidato corrigido e testado: 8426d39bdec0bee055dd7f30b76e5e260ef31094. HEAD documental: 6b0595f4fdaff0846130c753dddf36523cee4575 (sem alteração funcional). Não mesclado.
Esta entrega não é instalador, nem jogo completo homologado, nem release da main.

## Conteúdo
- historico/: ZIP R37 original preservado byte a byte, fontes e requisitos.
- src/: núcleo independente de persistência, relógio, FSM de viagem, ledger e adaptador do jogo.
- bancada.html: interface funcional de ensaio, não o jogo.
- testes/: Node e Playwright (200 fechamentos de aba reais aprovados em CI na bancada).
- integracao/: candidatos de arquivos originais modificados e módulos novos no layout exato do repositório. Os patches identificam somente as alterações. Não copiar por cima de uma versão mais nova sem comparação da base.
- evidencias/: logs reais de testes e de bloqueios, recibos GitHub e estado inicial CI.

## Verificação local
Node 24: `node --test testes/core.test.mjs historico/xodo-r37/test.mjs`.
Depois de checkout da branch, da raiz do repo:
```
node PROGRAMA/ferramentas/testes_regras.mjs 100000
node PROGRAMA/ferramentas/testes_v6_persistencia_ambientes.mjs
node PROGRAMA/ferramentas/testes_m001_v5.mjs
node --test PROGRAMA/web/v7/testes/*.test.mjs PROGRAMA/web/v7/historico/xodo-r37/test.mjs
```
Teste de estados reais do jogo requer a dependência original (branch XOD-). A versão em testes/game-state.test.mjs foi usada com uma cópia local parcial da base; sua equivalente em integracao/ usa imports relativos ao próprio jogo.
Bancada: executar `python -m http.server 8765 --bind 127.0.0.1` aqui e abrir http://127.0.0.1:8765/bancada.html. Playwright: instalar pacote e Chromium; `node testes/browser.mjs` (CHROMIUM_PATH opcional).
A execução local falhou por ausência do binário Chromium (duas tentativas). CI remota R38 aprovada: 9/9 verificações no Chromium 151.0.7922.34, 200/200 fechamentos/reaberturas na bancada, zero divergências ou cobranças órfãs nos cenários. Capturas reais desktop/mobile, backup JSON e código e relatório por execução estão em evidencias/chromium-ci. Ver também https://github.com/douglascorreacavasso/XOD-/actions/runs/50287967263.

## Integração
Leia integracao/DOCUMENTACAO/V7_PERSISTENCIA_R37_R38.md. O jogo original usa flag saveV7; não altera saves legados/branch principal. O motor FSM novo ainda está isolado: a versão V6 possui sua própria FSM parcial e estorno ao carregar, preservados. O arquivo app.js aguarda persistência antes de atravessar uma viagem paga quando a flag está ativa. A morte com reembolso parcial é somente política da bancada; não foi aplicada à economia real. O relógio fixo existe como módulo testado, mas não foi trocado no jogo.
O build celular requer núcleo compartilhado externo; apenas foi revisado e passou py_compile, não compilado integralmente. Não publicar CELULAR/ sem teste e build. Rollback por retirar flag e manter progresso separado, não limpar armazenamento. Não usar flag de forma simultânea com jogo legado na mesma origem.

## R39 inicial
Acesso ao primeiro carinho por botão, mantendo o toque na cápsula e modo legado; persistência imediata após cuidado bem-sucedido com a flag. Teste novo `PROGRAMA/web/v7/testes/game-browser.mjs` usa fonte real do jogo e núcleo estático já publicado, com migração do save, interação, reabertura e restauração em perfil novo, sem dependência externa. Primeira CI R39: 3 etapas integradas passaram (boot 3D, migração, gravação do carinho, bloqueio da segunda aba), teste interrompido por botão escondido na fase de ovo; registrada em evidencias/jogo-3d-tentativa-1. Corrigida posição na fita principal, fora dos botões .b ocultos no ovo. Reexecução: https://github.com/douglascorreacavasso/XOD-/actions/runs/50377346225. O build celular final, FPS em aparelho físico e a continuidade até a R53 permanecem pendentes.

## Resultado final desta rodada
CI no commit 8426d39bdec0bee055dd7f30b76e5e260ef31094: todos os 3 jobs concluídos com sucesso. Jogo 3D real: 6/6 cenários aprovados (incluindo migração, carinho, concorrência, reabertura, restauração em viewport móvel e ausência de exceções), zero recursos locais faltantes. Bancada: 9/9, 200/200 fechamentos, 101 reservas estornadas, 33 chegadas liquidadas, 33 retornos em andamento e 33 consolidados, sem divergências. Evidências PNG, código de backup do perfil sintético e JSON na pasta evidencias/jogo-3d-final; relatório da bancada em evidencias/bancada-r39-final. A janela de backup está funcional mas visualmente alinhada ao canto superior esquerdo; refinamento visual ainda é possível. Não houve teste completo desde o ovo até o primeiro mundo, FPS/memória/draw calls em aparelho físico, build integral ou distribuição Windows.

## R39B — Primeiros cuidados e percurso inicial
- Corrigido bloqueio da alimentação da cápsula: ela não anda; a bateria física deve ser oferecida ao alcance (135 unidades da cena). Mantidos o gesto de arrastar/soltar e o toque; o guia V7 oferece um botão que dispara a mesma ação.
- A animação de consumo não gera revisões parciais do save; a eclosão também aguarda o estado final. O backup durante essas ações lê o último estado confirmado. Restauração aguarda término da ação.
- O bebê tem acesso direto ao comando da porta pela interface, que usa a rota e as animações existentes, sem teletransporte pelo botão.
- Se a biblioteca Studio estiver indisponível, a alavanca informa o motivo; o Mundo Free M001 local continua gratuito, sem consumir a primeira viagem sorteada. Não simular um mundo pago que não existe.
- A chegada guarda a identidade do mundo e o histórico. Ao reabrir com uma visita interrompida, a V7 recupera o quarto e mantém histórico/saldo; não restaura posição interna do mundo.
- Rollback: branch main e versão V6 intocadas; candidato acessível somente com `?flags=saveV7`. O ZIP anterior permanece independente. Não remover IndexedDB para fazer rollback.
- Teste adicional: `node PROGRAMA/web/v7/testes/onboarding-browser.mjs` (Playwright/Chromium com o núcleo local CELULAR).

Resultado verificável: commit `21364f7f924c67e37a9eae408458121ac044a2b`; os três jobs da CI passaram. O navegador aprovou 8/8 cenários do jogo real, sem exceções JavaScript e sem recursos locais ausentes. As capturas, quatro vídeos WebM, backup e `onboarding-results.json` estão em `evidencias/r39b-final/`. O Chromium 151.0.7922.34 registrou média de 3,0 qps no quarto e 2,9 qps no M001 em renderização headless por software; isso não é medição de aparelho físico.

## Candidato V7 · CAIN corpos virtuais

Laboratório consultivo de formas benignas, com validação real e baseline direta. [Contrato, testes e compatibilidade](DOCUMENTACAO/CAIN_CORPOS_V7.md).
