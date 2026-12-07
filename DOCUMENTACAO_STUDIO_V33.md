# XODÓ Studio V33 e a integração com o XODÓ (06/12/2026)

Escrito pelo Claude a pedido do doug (via coordenador). Infraestrutura minha; o Studio foi construído pelo doug com o GPT.

## O que é o Studio
Programa de construir **texturas, móveis e mundos** do XODÓ. Fica em `C:\Users\Douglas\Documents\GitHub\Studio XODO` (repositório git, 237 MB, 5.038 arquivos). É uma página estática (Three.js e Tailwind externos) com versão para PC e para celular, também em HTML autocontido offline (`XODO_V33_PC.html`, `_Celular.html`, `_Offline.html`).

## O que o GPT entregou na V33 (texto que o doug colou)
- Versões PC e celular, offline e modular, com detecção de dispositivo.
- **310 mundos reconstruídos (34.390 peças)** e **400 cômodos preservados**.
- Território com dimensão livre (atalhos 2×2 e 30×30, limite 1000×1000, testado em 100×100).
- Mundos-exemplo: **Labirinto vivo** (24 muros móveis, 20 configurações a cada 5 min, transição de 8 s, ciclo de 100 min); **Serpente das alturas** (23 plataformas; a plataforma final leva o bichinho de volta); **Cidadela subterrânea** (121 peças em 3 estratos).
- Corte visual por altura (Superfície, Caverna I e II).
- Gerador procedural com 5 famílias e 10 mundos introdutórios.
- Aba **Móveis**: ateliê com nome, categoria, dimensões, textura, preço, durabilidade, finalidade e revenda, mais 15 modelos.
- Programação de movimentos com vários estados nos 3 eixos e plataforma que só anda quando o bichinho embarca.

## O que o próprio GPT admite que falta
Pouco detalhe artístico em relação às imagens de referência; só 5 famílias procedurais; **não está provado que todos os percursos dão para terminar**; não testado em celular físico. O README também diz que os testes não provam IA autônoma, combate, leitura de pacotes de conhecimento nem física articulada completa.

## Formato dos mundos (lido do arquivo)
`mundos/<id>.json`: `id`, `name`, `area` (30 por padrão), `objects[]` (cada peça: `type` = box, slab, cylinder, sphere, cone, rounded, hexprism ou ramp; `x`,`y`(base),`z`(centro), `w`,`h`,`d`, `color`, `rot` 0 ou 180, `patternId`, `rule`/`economy`/`knowledge`/`creature` quando a peça é de regra), `portal.spawn` (nascimento), `worldRules` (`entryCoins` 10–30 moedas, `difficulty`, `layers33`…), `catalogMeta` (descrição e objetivo). A entrada em moedas combina com a economia do XODÓ (a alavanca da porta custa 15).

## O que ficou integrado (06/12)
1. **Servidor do XODÓ lê o Studio só para leitura** (`/api/studio/listar` e `/api/studio/mundo`, só `catalogo.json` e `mundos/<id>.json`, id validado, nada gravado; caminho pela variável `STUDIO_XODO`).
2. **Aba Studio no XODÓ**: lista os 310 mundos, busca, "Visitar", "Voltar para casa", e "Abrir arquivo de mundo (.json)" (funciona sem a pasta do Studio).
3. **Visita em 3D**: o mundo é montado na cena do XODÓ (escala 1 unidade do Studio = 40 da cena); o Xodó nasce no ponto do portal, anda sozinho, **desvia das peças** (colisão por caixas; degraus de até 0,6 unidade e tetos altos não bloqueiam) e a câmera o segue. Modo ateliê = entrada grátis; sem ele vale o `entryCoins` do mundo.
4. **A porta de mundos do habitat** agora leva o bichinho a um mundo do Studio fixo para cada mundo da porta (pela semente), em vez de ser só um estado.
5. **Teste de percursos** (`PROGRAMA\ferramentas\percursos_studio.mjs`, lógica em `web\percursos.js`): confere pela geometria o que o bichinho alcança a partir do nascimento (andando e com pulo). Relatório: `RELATORIOS_SAIDA_CLAUDE_douglas.cavasso\01DEZ_xodo_quarto_interativo\PERCURSOS_STUDIO.md` e `SIMULACOES\percursos_studio.json`.

## Resultado do teste de percursos (310 mundos)
Resolução 0,5 unidade: **59 bons, 28 precisam de pulo, 223 parciais**; a 0,25 unidade deu 59 / 37 / 214, então o resultado é estável. "Parcial" quer dizer que menos de 60% dos objetos de regra (baús, recompensas, criaturas) são alcançáveis **sem mecanismos**. Isso é esperado nos 61 labirintos móveis e nas travessias suspensas (dependem de muros e plataformas que se mexem), mas a lista serve de fila de revisão. Limites: a análise é geométrica, não simula mecanismos, enigmas nem física; não prova que o mundo termina.

## Limites desta integração
- O Xodó não sobe em plataformas (não há física de pulo/escada no XODÓ); mundos em altura são visitados só no nível do nascimento.
- Mecanismos (labirinto vivo, plataformas que embarcam) aparecem parados na configuração inicial.
- Texturas e padrões (`patternId`) não são aplicados: as peças usam só a cor.
- Não foi testado em celular físico; a pasta CELULAR do XODÓ não inclui os mundos do Studio.

## Pendências (aguardam o doug)
- **Imagens e dados que o doug vai mandar** do que a IA passou a ele (inclusive os desenhos de corpos do bichinho): entram aqui e no jogo quando chegarem.
- Decidir a fusão das pastas parecidas do disco E (ver `PLANO_FUSAO_PASTAS_E.md` nos relatórios).

## Atualização 06/12 (tarde)
- Resumo e imagens da V32 guardados em `DOCUMENTACAO\STUDIO_V32_RESUMO_DO_GPT.md` e `DOCUMENTACAO\studio_v32_imagens\`.
- Anel pulsante quando o bichinho está atrás de uma peça do mundo (`oclusaoAnel` em app.js), conferido na tela.
