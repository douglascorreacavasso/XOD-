# Conferência: Livro Mestre (39 páginas) × jogo XODÓ — 07/12/2026

Fonte usada: o PDF do Livro Mestre (texto extraído página a página) e os resumos do GPT já salvos em `DOCUMENTACAO\` (V31–V45, V46–V55, V71–V90, Studio V32). Se a conversa original do GPT tiver detalhes que não entraram no livro, eles não estão nesta conferência.

Legenda: **feito hoje** = aplicado nesta rodada · **já existia** · **parcial** · **falta**.

| Cap. | O que o livro pede | Estado no jogo |
|---|---|---|
| 2.1 | Abre direto no ovo; carinho só vale na casca; comida arrastada até a boca | já existia (carinho por passar a mão na casca; comida 3D) |
| 2.1 | Caixa para o nome do cuidador, ligado à mão no grafo | parcial: o nome do bichinho existe; o nome do cuidador precisa ser conferido |
| 2.3 | Histórico da incubação muda a forma | já existia (formas por experiência) |
| 3 | Eclosão: quarto 2×2 com cama e porta, sem carregador grátis | parcial: carregador agora rende 8 de energia (antes 30); cama e porta existem |
| 4.1 | Comida é matéria; consumo parcial persiste | já existia |
| 4.2 | Resíduo sólido com colisão; limpeza | já existia (sujeira, vassoura, lixeira) |
| 4.3 | Queda proporcional; morte só em mundo perigoso | feito em 07/12 (morte = recomeço no quarto, descanso zonzo, guarda o grafo) |
| 5.1 | Nenhum sólido atravessa outro | já existia (colisão de arraste e queda) |
| 5.2 | **1 clique chama a atenção; 2 cliques = intenção de ir; ele pode aceitar, hesitar, recusar ou não entender** | **feito hoje** (`decidirApontar`, aprende o gesto com o tempo, nunca obediência automática) |
| 5.2 | PC: roda controla profundidade do objeto agarrado; celular: segundo dedo | já existia |
| 6–7 | Corpo modular, árvore de evolução por níveis | feito em 07/12 (trava por nível, árvore com 197 corpos) |
| 8 | Motores, articulações, sensores com desgaste | parcial: desgaste das peças por terreno (100 milhões de simulações) |
| 9–10 | Olhos como câmeras, aprendizado motor | falta no jogo (só no Studio/cérebro) |
| 11–12 | Livros pré-treinados, estante física | parcial: estante e leitura existem; catálogo de 400 não |
| 13.1 | Moedas separadas de XP e conhecimento | já existia |
| 13.2 | Saldo inicial 150, primeiro mundo grátis | **feito hoje** (1ª viagem pela porta grátis) |
| 13.2 | Recompensas com ID para não duplicar ao revisitar | parcial: trabalho já não paga duas vezes; baús nos mundos ainda não têm ID |
| 14.3 | Pagamento = N × Q × V × U × (0,5 + E/2); sem pagar repetido; gasta energia | **feito hoje** (`pagamentoTrabalho`, `concluirTrabalho`) |
| 14 | Estação física de trabalho que ele usa sozinho | falta (o trabalho ainda é um minijogo com o cuidador) |
| 16 | Loja com plataformas por nível; revenda = preço × 0,75 × conservação | falta (loja de roupas e carrinho existem; móveis e revenda não) |
| 17 | Casa que cresce, 400 cômodos | falta no jogo (existe no Construir/Studio) |
| 18.1 | Porta física, abre, vórtice, travessia pela abertura, sem teleporte | feito em 07/12 e conferido |
| 18.2 | Volta grátis; nunca cobrar duas vezes por falha | feito em 07/12 |
| 18.3 | Bolsa limitada (6 → 12), transporte físico, carrinho | feito em 07/12 |
| 18.3 | Estado de cada mundo persiste entre visitas | **parcial hoje**: ele lembra os mundos (visitas, datas); itens movidos lá dentro ainda não |
| 19–25 | Labirinto vivo, serpente, cidadela, criaturas, baús | parcial: mundos vêm do Studio; mecanismos vivos não estão no jogo |
| 26 | Câmera acompanha; apontar não vira controle por coordenada | feito hoje (o apontar passa pela decisão dele) |
| 26.2 | Retomar de onde parou | feito em 07/12 (pontos automáticos a cada 10 min, desfazer) |

## Testes desta rodada
`PROGRAMA\ferramentas\testes_regras.mjs`: 114 testes de comportamento, 0 falhas; 1 milhão de ciclos de ataque com entradas inválidas, 0 erros.
No navegador: dois toques no chão fazem ele andar até o ponto (6 de 6 pontos); porta → alavanca → dado → 1ª viagem grátis → mundo lembrado → voltar pela porta.

## O que falta, em ordem de valor
1. Estação de trabalho física que ele usa sozinho (cap. 14).
2. Loja de móveis com revenda e conserto pagos (cap. 16).
3. Baús e criaturas com ID de coleta nos mundos (13.2, 25).
4. Estado dos mundos (objetos movidos) salvo entre visitas (18.3).
