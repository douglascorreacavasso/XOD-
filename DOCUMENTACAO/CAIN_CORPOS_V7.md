# CAIN · Laboratório de corpos virtuais XODÓ V7

**Estado:** bundle estático homologado e implantado, base V7 R39B `a7d754aab762343f0faa841e7a4ebfb61028be5f`. Aplicado apenas como bancada consultiva no bundle estático, sem trocar corpo do Xodó existente. Os 197 modelos N5, evolução, perfil, ícone, estilos e dados do jogador permanecem intocados. Não é projeto de robô real, nem certificação de estabilidade, segurança, fabricação ou capacidade física.

## Uso e proveniência

Em Roupas → Corpos → CAIN · Laboratório de corpos, escolha cenário (corredor, rampa leve ou estação fixa), diâmetro máximo conservador, altura, inclinação, semente, orçamento e método. O laboratório propõe até três geometrias primitivas originais (duas famílias, três arranjos e cinco escalas), com identificação distinta do catálogo e do lote. A prévia é projeção sombreada da malha N4 de detalhe 2 real. Sem armas, ataque, objetivos militares ou aplicações em seres reais.

`cain-corpos-v7.js`: contrato fechado, opções geométricas, sequência tipada (família → escala → forma → verificação), replay independente, resultado ou abstenção. `cain-corpos-planner.js`: bundle simbólico de CAIN R24/R22 e baseline A*, mesmo código byte-pinado da integração Studio Games 0.4.3 PR #2 (código `5dbd671310374b5974180b3fac9fb4fab921d42a`), SHA256 `c54cf06603c864e7dbb878e14e7794f2ea9273d86d38981059ad5af43388820c`. Sem rede, pesos, fusão de modelos, ou execução de comandos externos. Memória de feedback isolada por fingerprint de forma/estágio/estilo virtual, até 24 preferências no navegador; somente ordena sugestões repetidas. Nenhuma promoção automática nem edição de catálogo, corpo ativo, cenário, economia, evolução ou memória principal.

## Validação geométrica e física virtual

`XodoBodyN4.build` confirma malhas fechadas por topologia; `XodoBodyRig.prepare` fornece raio conservador e altura, e cinco poses finitas; `XodoAssembly.sdf` e `auditarCorpos` verificam conectividade, pivôs e interpenetrações amostradas, sem confundir amostragem com garantia contínua. Para corpo de rodas em corredor/rampa, `fisica_vertical_v6.passoSolo` percorre o mundo sintético validado por `studio_dados.validarMundo`, 200 passos no corredor e 180 na rampa de 0,30. O perfil de rodas limita inclinação a 0,35; uma solicitação de 0,60 abstém. Estação fixa não recebe alegação de locomoção. As 197 geometrias existentes são preservadas; a auditoria histórica registra interpenetrações intencionais e não é razão para reescrevê-las. A prova `xodo.creative-body/1` guarda contrato, plano, geometria, medidas, resultados da simulação e hash; exportação revalida tudo, sem importar/aplicar automaticamente.

## Holdout independente

36 contextos inéditos × 3 métodos, 108 execuções. A mesma enumeração geométrica e orçamento por busca para todos; oracle exaustivo das opções com a prova real. Não reutilizamos o seed de desenvolvimento. SHA256 do recibo completo `f69549f57b38de1b106410047134aec18492d004ff897801d52fc1fab7b5b114`. Dados puramente sintéticos em `CAIN_CORPOS_V7_HOLDOUT.json`. Reproduzir com `node PROGRAMA/ferramentas/holdout-cain-corpos.mjs <seed> <output.json>`.

| Orçamento | Método | Propostas válidas | Contextos possíveis cobertos | Trabalho de planejamento | Inválidas | Assinaturas distintas |
|---:|---|---:|---:|---:|---:|---:|
|80|Construtivo direto|33|11/11|495|0|20|
|80|A*|0|0/11|825|0|0|
|80|CAIN R24|0|0/11|825|0|0|
|420|Construtivo direto|39|13/13|543|0|25|
|420|A*|39|13/13|6450|0|21|
|420|CAIN R24|39|13/13|6450|0|21|

Trabalho contabiliza transições de busca, ou um exame por configuração + quatro transições no método direto; pré-validação geométrica comum aos métodos e duração end-to-end contabilizadas separadamente no recibo. No orçamento alto o construtivo usou 91,6% menos trabalho de planejamento; duração total similar (aprox. 0,6 s para conjunto de 18 contextos), não uma vantagem geral de desempenho. Nenhuma macro R24 elegível. Não demonstrado ganho de R24 neste domínio; mantém-se método direto padrão e A*/R24 opcionais, não novas redes neurais. Não prova originalidade global e não promete desempenho de hardware real.

## QA e distribuição

26/26 testes selecionados (cinco novos), auditoria congelada intacta. QA offline no navegador real da fonte V7, personagem sintético `?forma=xodozao`, entrada Roupas→CAIN, três propostas construtivas e três R24, recibo exportado, feedback, abstenção, estado virtual de forma/estilo/geração preservado, zero erros JS. UI responsiva testada em janela de 390 px; não equivale a versão móvel distribuída. O executável instalado atualmente 0.1.0 é lançador local que serve a página raiz→`CELULAR/index.html`, snapshot antigo. Não substituir apenas `PROGRAMA/web`; preparar bundle estático V7 e validar migração/compatibilidade com origem, perfil e persistência antes de qualquer update. Preservar ícone e lançador/cantos, não fundir a branch desktop divergente automaticamente. Nenhuma instalação nesta etapa.

## Entrada estática real e migração/reversão homologadas em QA

A entrada instalada confirmada `index.html → CELULAR/index.html` utiliza launcher local estático. Os seis arquivos-chave antigos (raiz, HTML, app, catálogo, módulo comum, ícone) são idênticos byte a byte ao instalado. `build_celular_v7_verificado.py` gera staging novo sem remover nada, reaproveita o runtime comum já adaptado a localStorage (sem duplicar fallback), conserva ícone `86736fa34af4f1e4fd380aee1f6d4113969f6459389b709bf33a87f3d821343f` e catálogo `c0bc3b4d2a496d7ea5f4a1478778128857679202c37eee53f83c0d7fc7736a48`. Raiz mantém visual, passa query e atualiza lista de preload sem reutilizar cache obsoleto. Staging 303 arquivos; delta 53 (39 novos, 14 existentes; 609.182 bytes), nenhum removido.

QA na mesma origem/porta sintética: bundle antigo lê fixture; novo padrão legado preserva nome, forma, estágio, estilo, geração, moedas e inteligência. CAIN funciona sem alterar o animal. `?flags=saveV7` opt-in migrou o legado para IndexedDB e preservou bytes legados capturados após a gravação normal de saída. Reversão do conteúdo servido para o bundle antigo relê a mesma fixture. Zero erros JS. O teste verifica migração/reversão de cenário sintético, não autoriza sobrescrever perfil real. Atualizar estáticos somente após backup, fechamento normal e verificação de launcher, porta/origem, perfil, ícone e catálogo. A versão móvel rastreada agora expõe a bancada, implantada localmente conforme prova abaixo.

## Implantação local homologada

PR #2 código `29f9d6762d76317c0b3b989c7eb2f51fc6eaec28`: CI push 52239777422 e PR 52239802425 aprovados, regressão e navegador root. Atualização incremental de 53 arquivos (14 existentes, 39 novos), verificação local 303/303 arquivos do staging e 596 arquivos antigos não alterados. Backup integral dos 610 arquivos web anteriores, manifestos e procedimento de reversão por hash; a reversão remove somente arquivos novos reconhecidos e restaura os substituídos com backup. Launcher 0.1.0 original SHA256 `ce6c9108a1e3bfccca63b2ccd216c558df1ab544aae74d6344606f19103f6cd7`, porta 23063/origem, atalhos, perfil, ícone e catálogo preservados integralmente. Entrada `index.html` SHA256 `7597c33f8c33d0d6da924c7628368b321eb90d8b8080255b0fc781e9be944712`. Selftest pelo launcher realmente instalado `--teste` exit 0, encerramento normal, porta livre; nenhuma janela ou perfil de produção foi aberto. V7 permanece opt-in por query; a bancada já funciona no padrão legado. Não se trata de novo executável/instalador: o launcher e sua versão permanecem os mesmos, e o bundle web V7 recebeu as mudanças.
