# Integração das propostas aprovadas — V5 (14/12/2026)

Base preservada: main 02dd81976fed. Integração incremental no jogo Three.js existente, tanto PROGRAMA/web (PC) quanto CELULAR. Não substitui o código pelo protótipo Ed.63 nem altera o banco GEP.

## Entregue
- M001 permanente e gratuito, adicional aos três destinos antigos. Acesso pela porta física após eclosão. Volta gratuita.
- Representação paramétrica de 150 peças a partir das cotas selecionadas da maquete V5. 18 toras com duas entradas baixas (1,18 e 1,14), baú elevado visual, duas esteiras de 2,26 unidades e exatamente três coletores abertos de 0,66 por 0,88 por 0,42 em cada uma. O GLB de 93.182 triângulos aprovado na proposta não foi transferido nesta revisão; não confundir a geometria simplificada com a maquete exata.
- Trabalho no próprio mundo 3D: aproximação por segmentos testados, câmera que se aproxima suavemente, HUD responsivo, blocos animados, uma moeda por acerto, duas se o XODÓ cooperar e acertar por associação aprendida. Sem pagamento antes de completar; erro, saída ou rodada repetida não pagam. Os votos são dados locais de associação, não percepção visual neural. O progresso novo é opcional no save existente (m001Work).
- Ovo com nível zero real, sem menus avançados; carinho e alimento obrigatórios para eclosão. Após nascer, cama e portal; carregador e abajur aparecem mais tarde. Saves existentes mantêm o estágio.
- Árvore de ferramentas em categorias cumulativas sem retirar as abas anteriores.
- Catálogo de 413 mundos e 121 marcos (0–120) do Documento Mestre Ed.63, páginas 176–262. Busca e paginação. Os marcos são objetivos documentais, não competências homologadas, e os outros mundos não se tornam jogáveis só por constarem do catálogo.

## Testes e limites
Testes isolados em JavaScript: 10.000 rodadas com acertos/erros e tentativa de repetição; 4.004 amostras de rota de ida e retorno, sem colisão no modelo plano; catálogo e paridade de módulos PC/celular; 9 verificações da estação com DOM e Three.js simulados, incluindo cancelamento e recuperação de câmera. Sintaxe conferida. O arquivo PROGRAMA/ferramentas/testes_m001_v5.mjs reproduz as verificações puras em Node; não houve execução em navegador WebGL real nem homologação Windows ou celular nesta revisão.

## Pendências (não declaradas concluídas)
1. Importar o GLB V5 exato, incluindo ponte arqueada, terreno detalhado e todos os objetos; recalibrar os colliders a partir da mesma geometria. O motor atual usa colisões planas, não prova subida real, massa, flutuação ou alcance do baú. O baú ainda não é coletável.
2. Migrar os oito corpos Ed.09, física Ed.63 e árvores de competências para o motor atual com testes independentes; preservar o catálogo corporal existente e a memória.
3. Expandir cada uma das telas do atlas, mundos prioritários e demais sistemas progressivamente; não anunciar 413 mundos construídos.
4. Homologar em WebGL real, Windows e celular, validar saves e atualização, testar portal, rotas e minijogo de ponta a ponta; implementar instalador gráfico e atualizador conforme padrão universal.

Reproduzir testes puros: node PROGRAMA/ferramentas/testes_m001_v5.mjs
