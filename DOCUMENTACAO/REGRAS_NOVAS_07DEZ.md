# XODÓ — regras novas pedidas pelo doug (07/12/2026)

Adendo ao Livro Mestre. Tudo aqui foi pedido por mensagem do doug em 07/12 (03:32 UTC) e está no código em `E:\PROJETOS\XODO\PROGRAMA\web\regras_jogo.js` (lógica pura) e `desgaste.js` (gerado por `SIMULACOES\desgaste\desgaste_modelo.py`). Os números são **propostas de equilíbrio**: ninguém jogou isso por horas ainda. Autoria: infraestrutura escrita pelo Claude; nada disso vem do aprendizado autônomo do Nerael.

## 1. Decisões do doug, como foram entendidas

| Tema | Decisão |
|---|---|
| Saldo inicial | 150 moedas (X$) numa vida nova (também depois do reset total). Quem já tem save mantém o saldo que tinha. |
| Portal | Todo mundo sorteado é **pago**, tem valor e é aleatório. A ida é paga, a **volta é grátis**. Existe um **mundo base grátis** (os três mundos de comida) sempre disponível. |
| Sorteio | Alavanca gira um dado de 100 lados; o número revela o mundo, o nome e o preço. |
| Preço | Sem desconto por ele ser pobre: o preço acompanha o que o mundo rende. Mundos mais difíceis escondem tesouros maiores (conhecimento e dinheiro) e custam mais. |
| Morte | **Reinício**: volta ao quarto, perde o que pegou no mundo (os itens voltam aos lugares), fica zonzo e precisa descansar (padrão 15 min). **O grafo continua**; a morte vira erro registrado para ele não repetir. |
| Apagar conhecimento | Função separada (Ajustes): **desfazer o último aprendizado** (volta a um ponto anterior) ou **apagar tudo**, com pergunta de segurança e a palavra APAGAR. |
| Slots | Começa com 2, cresce com a evolução até 6 e chega a 12 na evolução mais humanoide. O resto ele leva na mão. |
| Carrinho | Objeto separado do mundo (não é slot): fica onde foi deixado e segue as regras do mundo. |
| Desgaste | Peças (roda, esteira, perna, braço, garra, motor) têm vida 0–100 e gastam conforme terreno, velocidade, carga, inclinação, batidas e bateria. Pet de rodas do início não gasta; com a evolução entram as regras do mundo físico. A 0%, a peça quebra e para de funcionar. |
| Base de carga | Fixa e grátis, mas rende pouco (8 de energia por uso, antes 30). Ele ganha mais comendo, e **só come se encostar na comida** (já era assim: a comida vai ao chão e ele anda até ela). |
| Roupas | Sem ajuste automático: se ele cresce vestindo camisa, ela **rasga**. Chapéu (cabeça) e rosto escapam. |
| Corpos | Trava por nível (fase 0–9 → níveis 0, 0, 4, 9, 16, 31, 47, 63, 79, 95). Árvore em `ARVORE_EVOLUCAO_CORPOS_07DEZ.md`. |
| Livros pré-treinados | 400 livros de transferência de conhecimento: confirmado pelo doug (conteúdo ainda não escrito). |

**Ponto contraditório na fala do doug:** num trecho ele disse que morrer "só reseta o nível dele, volta a ser um ovo"; depois, na regra final, que morrer = reinício no quarto, perde os itens do mundo, fica abatido e descansa. Segui a **regra final** (volta ao quarto, mantém estágio e conhecimento). Se ele queria mesmo voltar a ser ovo, é uma linha em `morteFisica`.

## 2. Slots da bolsa

Ovo 1 (só a bateria inicial) · bebê 2 · criança 2 · jovem 4 · adulto 6 · mestre 9 · lenda 12. Cada slot guarda até 20 unidades do mesmo item. Carrinho: 24 slots, custa 40 moedas, a partir do nível 6, e fica no mundo onde foi deixado.

## 3. Portal: dado de 100 lados, preço e mundos

- Os 100 números são distribuídos por dificuldade (1 a 6) em fatias **5 / 15 / 25 / 25 / 18 / 12** (embaralhadas por uma semente, para o número não parecer ordenado).
- O mundo vem dos 370 mundos do Studio (ou dos 25 da porta, se a pasta do Studio não estiver no computador).
- **Preço da ida** = 45% do ganho bruto esperado do mundo × (0,9 a 1,3 conforme o tamanho em peças). Ganho esperado por visita completa, tirado das faixas do Livro Mestre (baús 5–250, criaturas 2–120, desafios 10–150):

| Dificuldade | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|
| Ganho esperado (moedas) | 30 | 60 | 110 | 180 | 280 | 420 |
| Preço da ida | 12–18 | 24–35 | 45–64 | 73–105 | 113–164 | 170–246 |
| Nível recomendado | 0 | 4 | 9 | 16 | 31 | 47 |
| Fatia do dado (números) | 5 | 15 | 25 | 25 | 18 | 12 |

- Girar de novo exige esperar 3 minutos (a alavanca não vira caça-níquel). O mundo base continua grátis.
- **Limite honesto:** hoje o "mundo se adapta ao nível dele" só aparece como **nível recomendado** na tela e como volta grátis se ele não der conta; o conteúdo do mundo ainda não muda com o nível.

## 4. Morte e memória

- Morrer: tira da bolsa o que foi pego **neste mundo** (voltam aos lugares), integridade 35%, energia ≤30, alegria ≤35, descanso de 15 min (mais por queda alta ou ataque; teto de 45 min). Durante o descanso ele anda a 50% e não abre portal. Ao acabar, a integridade sobe para pelo menos 70%.
- **Desfazer o último aprendizado:** anel de 5 pontos (um a cada ~10 min) com cérebro, atenção, emoção e conversa do jogo. **Limite honesto:** o grafo GEP em `E:\NERAEL_GEP` não é revertido (é do Nerael e não mexo nele); desfazer vale para o que o jogo guarda.
- **Apagar tudo:** pergunta "Tem certeza? Isso vai apagar até o conhecimento dele geral. Ele ficará totalmente apagado.", depois escrever APAGAR. Nasce de novo (geração +1, saldo 150).
- O botão antigo "Renascer voluntariamente" saiu de Ajustes (o código de `renascer` continua no arquivo, sem botão).

## 5. Desgaste das peças

Dano por minuto de movimento = (100 ÷ vida de referência da peça) × fator do terreno × velocidade^1,5 × (1 + 1,2 × carga²) × (1 + 0,8 × inclinação/45) × (1 + 0,5 × batida) × (1,4 se bateria < 20%) × (1 − 0,4 × manutenção) × intensidade do nível.
Intensidade = 0 até o nível 9, sobe reto até 1 no nível 31 (assim o pet de rodas do início não gasta).

Vida de referência (minutos): roda 600, esteira 900, perna 500, braço 700, garra 400, motor 800.
Estados: boa (>25%), desgastada (≤25%, anda a 85%), quase quebrando (≤10%, anda a 60%), quebrada (0%, não anda). Conserto custa 60% do preço da peça × o que falta de vida (roda 50, esteira 80, perna 60, braço 70, garra 40, motor 120 moedas).

**Horas de movimento contínuo até quebrar** (nível ≥ 31, velocidade normal, sem carga):

| Terreno | roda | esteira | perna | braço | garra | motor |
|---|---:|---:|---:|---:|---:|---:|
| liso | 10,0 | 15,0 | 8,3 | 11,7 | 6,7 | 13,3 |
| grama | 9,1 | 15,0 | 8,3 | 11,7 | 6,7 | 12,7 |
| terra | 7,7 | 13,6 | 7,6 | 11,7 | 6,1 | 11,6 |
| areia | 5,9 | 12,5 | 6,0 | 10,6 | 5,1 | 10,3 |
| lama | 6,2 | 12,5 | 5,6 | 9,7 | 4,8 | 9,5 |
| gelo | 12,5 | 16,7 | 6,4 | 11,7 | 6,7 | 12,1 |
| neve | 7,7 | 15,0 | 6,0 | 11,7 | 6,1 | 11,1 |
| cascalho | 5,0 | 10,0 | 5,6 | 10,6 | 5,6 | 10,3 |
| pedra | 4,8 | 9,4 | 4,6 | 10,6 | 5,6 | 9,9 |
| degraus | 3,8 | 8,8 | 5,2 | 10,6 | 6,1 | 9,5 |
| rampa | 7,7 | 12,5 | 6,4 | 11,7 | 6,7 | 8,9 |
| ponte | 10,0 | 15,0 | 7,6 | 11,7 | 6,7 | 13,3 |
| água rasa | 7,1 | 12,5 | 6,4 | 9,7 | 5,6 | 8,3 |
| esteira rolante | 14,3 | 21,4 | 10,4 | 11,7 | 6,7 | 16,7 |
| lava | 2,5 | 4,3 | 2,2 | 3,9 | 2,1 | 3,0 |

Efeito de cada situação numa perna andando em pedra (horas até quebrar): devagar 13,1 · normal 4,6 · rápido (v=2) 1,6 · carga cheia 2,1 · carga dupla 0,8 · subida de 30° 3,0 · batendo 3,1 · bateria baixa 3,3 · revisada 7,7 · tudo ruim junto 0,09.

**Como foi simulado:** `SIMULACOES\desgaste\desgaste_modelo.py` sorteou **100.000.000 de cenários** (peça, terreno, velocidade, carga, inclinação, batida, bateria, manutenção, nível) em ~2 minutos e conferiu: nenhum valor infinito ou negativo, desgaste sempre crescente com velocidade, carga, inclinação e batida, nenhum desgaste abaixo do nível 9 e nenhuma peça durando menos de 1 minuto. Resultado: **0 violações** (arquivo `rodada_100M.txt`). Só há 94.936 cenários (0,09%) com vida muito longa (informativo: lava ≠ liso, andando devagar com manutenção).
**Limite honesto:** isso testa a *coerência da fórmula*, não se o jogo fica divertido. Os fatores por terreno são propostas minhas. No jogo, o terreno vem do **tema do mundo** (lava, gelo, areia, degraus…), porque os mundos do Studio ainda não carregam o piso por região; no quarto o terreno é liso. A carga é a ocupação da bolsa.

## 6. Roupas que rasgam

Ao evoluir (estágio sobe), as roupas de **pescoço, costas e peito** rasgam e somem do guarda-roupa; **cabeça (chapéu) e rosto** escapam. Não existe slot de acessório redondo ao redor do corpo ainda.

## 7. Testes

`PROGRAMA\ferramentas\testes_regras.mjs`: 40 conferências de paridade Python × JavaScript do desgaste + 53 testes de comportamento + **100.000 ciclos de ataque** (entradas NaN, infinito, negativas, textos, listas vazias e sequências aleatórias de 14 operações): **0 erros** e nenhuma moeda, item, peça ou energia fora dos limites. O ataque achou 4 falhas reais antes (NaN no desgaste, preço infinito, índice negativo do dado, preço de peça negativo), todas corrigidas.
Rodar: `node PROGRAMA\ferramentas\testes_regras.mjs 100000`.

## 8. O que ainda NÃO existe

- O carrinho é só lógica e painel (Roupas → Bolsa e carrinho): não há objeto 3D de carrinho andando atrás dele.
- O mundo não muda de conteúdo conforme o nível (só recomenda nível).
- Sem tela de loja no jogo; sem 400 cômodos; sem conteúdo dos 400 livros.
- Não joguei isso por horas: o equilíbrio de preço e desgaste precisa do seu olho.
