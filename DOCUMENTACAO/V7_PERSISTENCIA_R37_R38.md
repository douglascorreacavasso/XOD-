# XODÓ V7 – R37/R38: candidato experimental de persistência
Autor do projeto: Douglas Corrêa Cavasso. Desenvolvimento assistido por ChatGPT. 18/12/2026.

Base fixada: `eb10d88a2461b53d2f345370521da93f8c5c8be6` (V6 R38, progressão dos mundos).
A implementação original de viagem V6 permanece; sua reconciliação no boot já estornava reservas pendentes. Não substituir a economia global por um ledger parcial.
O novo módulo `v7/travel.mjs` é uma bancada isolada de máquina de estados e ledger; inclui estorno integral antes da chegada, parcial de 40% na morte, recompensa idempotente, sorteio acessível e epoch. Não é ainda a economia do jogo.

## Como testar candidato
- Servir o jogo pelo servidor original. Na URL de **PROGRAMA/web/index.html** adicionar `?flags=saveV7` (ou `&flags=saveV7`). Sem flag, persiste como na V6. A flag não é validação da versão.
- A primeira abertura migra o slot xodo via API existente; preserva a fonte antiga. O banco separado usa IndexedDB, SHA-256 cobrindo revisão, backup anterior, revisão CAS e Web Locks. Se a leitura antiga falhar, não cria save novo (somente em perfil de teste deliberadamente vazio, use também `novoV7=1`).
- Apenas uma aba V7 por origem/perfil controla a escrita. Segunda aba não inicia o jogo; pode exportar o backup se um save existir. Feche a primeira e recarregue a segunda. Não use simultaneamente modo legado e V7, nem assuma sincronização entre aparelhos/origens.
- Para backup, abra Backup V7 ao lado da marca XODÓ na fita principal. Baixe JSON ou copie código compactado. Restaurar requer confirmação. A versão original e sua fonte de save não são alteradas. Não usar backup não confiável; hash detecta corrupção, não autentica autoria.
- O slot XODÓ é persistido; slots objetos, checkpoints e grafo externo ainda usam a arquitetura legada. A interface de ensaio não é o jogo.
- Cobrança reserva espera gravação confirmada antes de atravessar. Na chegada grava de novo. Em falha, aviso, cancelamento quando possível e backup manual; não se promete flush assíncrono ao fechar janela.
- Build: `python PROGRAMA/build_celular.py` requer núcleo comum externo. O candidato adiciona a cópia dos módulos V7, mas não publica CELULAR/ nem GitHub Pages. O modo legado permanece inalterado. HTTPS ou localhost é necessário para Web Crypto e Web Locks. Com HTTP de rede local geralmente não funciona; use modo legado ou HTTPS.
- Rollback: feche a aba com flag, exporte backup antes; abra sem flag para voltar ao save legado (não mescla progresso entre versões). Não limpar IndexedDB. Reverter a branch candidata não apaga original.
- Bancada: `python -m http.server 8765 --bind 127.0.0.1` na pasta PROGRAMA/web/v7; abrir /bancada.html. Para executar testes navegador instalar playwright e Chromium, `node PROGRAMA/web/v7/testes/browser.mjs`. Opcional CHROMIUM_PATH.
- CI candidata aprovou regras originais, novos módulos e 200/200 fechamentos/reaberturas de aba na bancada. Não equivale a homologação do jogo, morte durante transação em andamento, nem dispositivos físicos.
- Execução local (dependências JS originais baixadas do commit): regras 114/114, 100.000 ciclos sem erros; persistência de ambientes 2.400 verificações; M001 10.000 rodadas; testes novos + antigos 18/18, incluindo 200 interrupções **simuladas** na lógica original. Chromium local: executável ausente. Logs anexos ao pacote cumulativo.

## Pendências
Homologação do jogo 3D com versões geradas, vídeo e métricas de FPS em dispositivo real; checar quotas/emissão do erro e encerramento abrupto; integrar ledger completo à economia, clock à simulação, R39–53. Não mesclar na main até testes de regressão e homologação.

## R39 – primeira ação e CI real
Botão de carinho no guia do ovo e salvamento imediato dos cuidados bem-sucedidos com flag. Primeiro teste do jogo 3D encontrou Backup V7 escondido pela barra durante o ovo; correção usa fita principal ao lado da marca. Execução https://github.com/douglascorreacavasso/XOD-/actions/runs/50377346225, commit 8426d39bdec0bee055dd7f30b76e5e260ef31094: regressão, 9/9 testes na bancada (200/200 fechamentos de abas) e 6/6 verificações do jogo 3D com Chromium 151.0.7922.34. Testes de jogo: migração do progresso, renderização da cápsula, carinho e persistência imediata, exclusão de escritor concorrente, reabertura, restauração em perfil limpo com viewport mobile, zero exceções JS e zero recursos locais faltantes. O teste usa fonte PROGRAMA/web + núcleo CELULAR já existente e servidor sintético para fallback offline. Não representa build mobile final ou dispositivo físico. Capturas e backups auditáveis disponíveis nos artefatos da execução. R39 segue parcial: bateria/alimentação até nascimento e primeiro mundo ainda não foram testados e os ajustes econômicos completos ainda não foram integrados.
