# Cruzamento: Livro Mestre do XODÓ × o que a fábrica já fez (06/12/2026)

O Livro Mestre (PDF de 39 páginas, "Edição 01 · dez 2026") é uma consolidação de especificação de produto feita pelo GPT. Este arquivo compara cada seção dele com o que existe no meu trabalho do dia (fábrica de objetos, 197 corpos, 60 terrenos, catálogo da loja, painel Fábrica da Oficina) e com os documentos V31–V90 já registrados.

O PDF original está guardado em `E:\PROJETOS\XODO\DOCUMENTACAO\XODO_Livro_Mestre_do_Projeto.pdf` como documentação (não é código nem prova de implementação).

## Resumo em quatro linhas

1. O que o livro pede **e já existe**: 305 comidas em 14 famílias (exatamente as mesmas 14), 10 plataformas de trabalho com os mesmos nomes, 3 tamanhos de estante + altar, corpos modulares (rodas, esteiras, quadrúpede, humanoide, híbridos), 3 mundos prioritários (já estão no Studio V33), regra de revenda de no máximo 75 %.
2. O que o livro tem **e meu levantamento não tinha**: preços de referência da loja (plataformas 60 a 1.500 X$, cama 35, estante 45, sofá 60, carregador 120, piscina 180, impressora 3D 850), o quadro de estágios por nível (0 a 121+), os 12 perfis de objeto, os 400 cômodos (20 funções × 20 estilos), os preços de portal por mundo, microblocos, mesa de desenho e impressão 3D dentro do jogo, inventário de 6 slots, tabela de materiais especiais, e a lista de decisões ainda abertas.
3. **O que apliquei agora** (só no catálogo e nos móveis): preços de referência do livro, nível mínimo e fonte em cada item, e três móveis que o livro cita e eu não tinha (estação de carga, piscina, impressora 3D). Catálogo passou de 5.222 para **5.270 itens**.
4. **Defeito meu achado no caminho**: os móveis da fábrica estavam com as caixas deslocadas (pés da cama soltos do corpo). Corrigi na origem e regerei as prévias (detalhes na seção 4).

## 1. Seção por seção

| Seção do livro | Situação | Onde está / o que falta |
|---|---|---|
| 01 Ideia central; 05 Física, mão e autonomia | Não é da fábrica | Regras de design do jogo. Já refletidas nos documentos V31–V90. |
| 02 Primeiro acesso e incubação | Não mexi | Pertence ao jogo XODÓ (ovo, nome do cuidador, alimentar). Não está na Oficina nem na fábrica. |
| 03 Primeira casa (2×2, cama, porta) | Parcial | Cama existe no catálogo; **estação de carga** entrou agora. O livro diz que o quarto inicial NÃO tem carregador gratuito, então ela só aparece na loja. |
| 04 Alimentação | Coberto | 305 comidas em 14 famílias, mesma contagem do caderno; cada comida tem versão robô. Efeitos (energia, saúde...) ainda não definidos. |
| 06 Corpo modular | Coberto na forma | 197 corpos (80 formatos + 117 modulares). Evolução de anatomia dentro do jogo: não feita. |
| 07 Estágios e níveis | Ligado agora | Cada item e corpo ganhou `nivel_min` baseado no quadro do §7 (ver seção 3). |
| 08 Motores (79 canais), 09 Olhar, 10 Aprendizado motor | Só documentado | Está no documento V31–V45. Nada implementado. |
| 11 Livros pré-treinados, 12 Catálogo de 400 livros | Parcial | O catálogo tem 276 livros como OBJETOS (capa, cor, símbolo). Os 400 pacotes de conhecimento (200 gerais + 200 motores) **não** foram produzidos: só lista no documento V46–V55. |
| 13 Moedas e ciclo econômico | Parcial | Categoria "moedas" (88 itens visuais) e preços. Fontes de renda (baú 5–20 X$, criatura 2–8, etc.) e saldo inicial (50 ou 150) são decisão do doug. |
| 14 Trabalho como desenvolvimento; 15 Os 30 trabalhos | Só documentado | Lista no V71–V90. As 10 plataformas existem como objeto, sem programa dentro. |
| 16 Loja, plataformas, móveis e conservação | **Ajustado agora** | Preços de referência aplicados (seção 2). Desgaste e revenda: `revenda` nunca passa de 75 %; a fórmula exata do livro (preço × 0,75 × conservação) depende de o jogo medir a conservação. |
| 17 A casa que cresce e os 400 cômodos | **Não coberto** | 20 funções × 20 estilos é um catálogo de cômodos inteiros. Eu fiz móveis e plataformas, não cômodos. Candidato a próxima etapa. |
| 18 Porta, transporte, preços de mundos | **Não coberto** | Preços (labirinto 5, jardim 10, ruínas 15, fábrica 25, arena 35, avançado 50, raro 100 X$) e inventário de 6 slots → 12 não existem em nenhum arquivo meu. Ficam registrados aqui. |
| 19 Regras arquitetônicas, 20–22 três mundos | Já existe | Labirinto vivo, Serpente das alturas e Cidadela subterrânea estão no Studio V33 (`XODO_V33_*.json`). Meus 60 terrenos seguem a mesma gramática (perímetro sólido, rampas, escadas, pontes). |
| 23 Famílias de fases (20) | Parcial | Meus terrenos cobrem 12 tipos: escadas, rampas, degraus irregulares, ponte alta, pedras de travessia, vala funda, zigurate, espiral, pisos de atrito, túnel, labirinto, barreiras. **Faltam**: gelo/superfícies especiais de verdade, água e ilhas, lava, esteiras e mecanismos, elevadores, quebra-cabeças físicos, encaixe, coleta, criaturas, vilas, laboratórios. |
| 24 Camadas evolutivas | Parcial | Agora cada item tem `nivel_min`. O motor que esconde/revela objetos por nível não existe. |
| 25 Criaturas, baús, mecanismos | Parcial | Baús e chaves (96 itens). Criaturas: não. Esteiras e mecanismos programáveis: não. |
| 26 Câmera, mistério, exploração | Não é da fábrica | — |
| 27 a 30 Studio (modos, encaixe, planta, modelagem, texturas) | Não mexi | É o Studio V33 existente. Minha contribuição foi o painel **Fábrica** (peças prontas editáveis). |
| 31 Materiais especiais | Parcial | Minhas peças só têm sólido, brilho e água translúcida pintada. Os tipos físicos do livro (água que flui, fumaça, esteira ativa, perigo, plataforma móvel) são do Studio. |
| 32 Construção recreativa, microblocos, mesa de desenho 3D | **Não coberto** | Impressora 3D entrou como móvel. Microblocos (2,5 %, 5 %, 10 %, 20 % da altura do corpo) e a mesa de criação dentro do jogo não existem. |
| 33 Perfis de objetos (12) | Parcial | Tenho visual, econômico (preço, revenda, raridade), evolutivo (nível, fase), conservação (durabilidade) e disponibilidade (fonte). **Faltam**: físico (massa, atrito), movimento, cognitivo, interação, trabalho, sensorial, dependências. |
| 34 Catálogos e formatos | Superado | Livro fala em meta de 1.210 modelos; o catálogo tem 5.270 (cerca de 400 desenhos-base × paletas/materiais/tamanhos). Arquivos separados e HTML offline: feito. |
| 35 Plano, 36 Bancada de testes, 37 Decisões | Referência | Ver seção 5. |

## 2. O que mudou no catálogo

Preços de referência do livro (§16) aplicados. O item comum de tamanho normal custa exatamente o valor do livro; raridade e tamanho continuam multiplicando.

| Item | Antes | Agora | Origem |
|---|---|---|---|
| Plataforma cognitiva básica | 389 | 60 (nível 3) | Livro |
| Terminal de memória | 1.588 | 120 (nível 8) | Livro |
| Bancada de lógica | 2.025 | 180 (nível 15) | Livro |
| Plataforma motora | 778 | 250 (nível 16) | Livro |
| Laboratório sensorial | 2.592 | 320 (nível 20) | Livro |
| Terminal linguístico | 1.231 | 350 (nível 25) | Livro |
| Simulador de experiências | 3.110 | 500 (nível 35) | Livro |
| Laboratório de invenção | 2.835 | 750 (nível 50) | Livro |
| Estação de produção de livros | 6.653 | 900 (nível 65) | Livro |
| Núcleo de autodesenvolvimento | 6.804 | 1.500 (nível 80) | Livro |
| Cama | 21 | 35 | Livro |
| Estante de livros | 56 | 45 | Livro |
| Sofá | 57 | 60 | Livro |
| Estação de carga (nova) | — | 120 | Livro |
| Piscina (nova) | — | 180 | Livro |
| Impressora 3D (nova) | — | 850 | Livro |
| Estantes média, grande e altar de feitiços | 1.847 / 2.948 / 4.180 | 90 / 160 / 600 | Proposta minha (o livro só cita "estante 45") |

Cada item do catálogo ganhou três campos novos: `nivel_min` (nível mínimo sugerido, ligado ao quadro de estágios), `fonte` (loja, baú ou desafio, conforme a raridade) e, quando vem do livro, `preco_ref`. Tudo continua sendo **proposta de equilíbrio, não testada em jogo**, como o próprio livro diz.

## 3. Ligação fase → nível mínimo (proposta)

| Fase do item | Nível mínimo | Estágio do livro |
|---|---|---|
| 1 | 0 | Ovo |
| 2 | 4 | Eclosão |
| 3 | 9 | Locomoção |
| 4 | 16 | Pernas iniciais |
| 5 | 31 | Quadril |
| 6 | 47 | Cabeça |
| 7 | 63 | Cotovelos e pulsos |
| 8 | 79 | Garras |
| 9 | 95 | Dedos |

## 4. Defeito encontrado nos meus móveis (corrigido)

Os 41 desenhos de móveis foram escritos com a posição da caixa medida pelo canto, mas o montador de modelos lê o centro. Resultado: as caixas ficavam deslocadas de meia largura e peças como os pés da cama apareciam soltas fora do corpo. Isso afetava os 608 itens de mobília que eu tinha entregue (e as peças correspondentes do painel Fábrica da Oficina). A correção é uma só, no montador de móveis; as prévias e as peças da Oficina foram regeradas.

## 5. Decisões do livro: respostas do doug (06/12, noite)

Decididas, nas palavras dele:
- **Saldo inicial: 150 X$** ("Saldo inicial pode ser de 150x").
- **Casa original:** é a casa básica, o quartinho com uma cama e a base de carregamento, e acabou. O começo mais básico ainda é só um círculo onde cabe o ovo; ao sair do ovo aparece a versão com a cama, onde ele é colocado em cima para aprender a dormir. Isso **muda o livro**: o §3 dizia que o quarto inicial não tem carregador. Vale a resposta do doug: a base de carregamento faz parte do quarto inicial. A "Estação de carga" do catálogo (120 X$) fica como item de loja (carregador adicional ou melhor).
- **Slots do inventário:** não é um número fixo; cresce com a evolução dele. O 6 → 12 do livro era só uma sugestão.

Ainda abertas (o doug não respondeu): portal pago (acesso vitalício ou pagamento por ida) e morte (perda definitiva ou hibernação). Faixas de níveis, 400 livros, 30 trabalhos e preços continuam sendo planejamento, não regra.

## 6. Os prints do beta tester ("adendos outros")

O PDF tem cinco páginas e todas são do **Origami Studio** (botão Guiado, voltar ao catálogo, gerar manual, tela cheia, sequência de páginas, posição da função Dobras). Nenhum print é do XODÓ ou da Oficina. Esses pontos ficam com a conversa do Origami e eu não mexi em nada deles.
