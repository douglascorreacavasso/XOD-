# 32 - XODÓ – bichinho virtual que evolui

*Pasta criada pelo Claude em 16/11/2026 a pedido do doug. Nome escolhido pelo Claude ("xodó" = o queridinho de alguém).*

**Estado:** versão 1.0 pronta para o teste do doug (programa do Windows funcionando, bancadas passando).

## Pedido do doug (16/11/2026)
Um Tamagotchi mais inteligente, com IA e fala, "estilo um Digimon da vida": analisar os Tamagotchis (inclusive os de Discord, que ele não gostou por terem **vida muito curta**) e o sistema de evolução dos Digimons e bichinhos virtuais em geral, para ter de base. No primeiro pedido: usar o **estágio infantil do robô** e o ambiente 3D com emoções na tela.

## Onde está
| O quê | Caminho |
|---|---|
| Programa | `E:\PROJETOS NERAEL\32 - XODÓ – bichinho virtual que evolui\PROGRAMA\` (abrir com `XODO.bat`) |
| Regras do jogo (lógica pura, testável) | `PROGRAMA\web\xodo.js` |
| Formas 3D | `PROGRAMA\web\formas.js` (usa as peças e o rosto do `_NUCLEO_ROBOS`) |
| Salvamento | `PROGRAMA\DADOS\xodo.json` (+ `.bak`) |
| Aprendizado | `E:\NERAEL_GEP\xodo.gep.sqlite` (contrato GEP V1) |

## O que veio da pesquisa e o que mudou
| Base | O que aproveitei | O que é diferente no XODÓ |
|---|---|---|
| Tamagotchi | fome, alegria, disciplina, sujeira, doença, luz para dormir, manha (chamado falso) e erro de cuidado (chamado sem resposta) | erro de cuidado só depois de **30 min** (no Tamagotchi são 15) |
| V-Pet Digimon | evolução por erros de cuidado, treinos e batalhas; contadores zeram a cada evolução; vitórias contam para os estágios altos | regras e formas próprias (nenhuma forma copiada) |
| Bichinhos de Discord | — | **nunca morre**: sem cuidado ele **hiberna**; fora do programa entra em modo soneca (aguenta ~2 semanas antes de hibernar) |

## Vida e evolução
7 estágios: Ovo-cápsula (2 min) → Bebê (1 h) → Criança (1 dia) → Jovem (3 dias) → Adulto (7 dias) → Mestre (21 dias) → Lenda (para sempre). Tempo contado só com o programa aberto. 16 formas:
- Bebê: Faísca. Criança: Pipoquinha (≤2 erros) ou Rabisco.
- Jovem pelo que você mais fez: Bolota (carinho), Parafuso (treino/batalha), Pirilampo (conversa).
- Adulto: Xodózão/Ranzinza, Trator/Corisco (precisa 3 batalhas), Professor Tela/Vagalume (40 palavras).
- Mestre pela vida inteira: Guardião (treino), Inventor (conversa), Maestro (carinho).
- Lenda: Xodó Lendário, só com 45 dias cuidados e até 10 erros na vida.
- Renascer é opcional: nova geração herda 10% da vida e as formas descobertas.

## IA e fala (sem modelo de fora)
- Ovo não fala; Bebê só "bip"/"mã"; Criança repete palavras que aprendeu com você; do Jovem em diante conversa de verdade (motor de conversa comum, contas, "quando eu disser X, responda Y").
- Toda palavra nova que você usa entra no vocabulário dele (teto de 3.000).
- Motor emocional (PAD + impulsos) e 36 expressões; as necessidades puxam o humor; voz fica mais grave a cada estágio.
- 👍/👎 e cada cuidado viram episódios no grafo.

## Testes feitos (16/11)
- Estresse da lógica: 206 cenários (60 vidas inteiras de 1 a 70 dias com 5 níveis de cuidado e 3 focos, ramos de evolução, ausência de 15 min a 500 dias, 50 estados corrompidos, emoções, conversa, contas): 206/206.
- Achado e corrigido pelo estresse: antes ele hibernava com 7 dias fora; agora aguenta ~2 semanas.
- No programa: Ovo → Faísca → Pipoquinha testado com tempo acelerado.
- Bancada de ataque do servidor: 76/76 (junto com a ROBOFICINA).

## Fases seguintes (doug)
- Fase 2: leitura do rosto pela câmera (com autorização, só na sessão) para ele reagir e imitar suas expressões; fala pelo microfone.
- Fase 3: ele gerar o próprio modelo 3D e expressões novas.
- Ligar ao EMOTION (expressões e personalidade) e à ROBOFICINA (corpo físico).
