# XODÓ — arquitetura narrativa e mapa de interações V1 (14/12/2026)
## Direção
O XODÓ é uma vida robótica virtual, não um avatar obediente nem uma sequência de upgrades. O jogador é cuidador, professor, parceiro de descoberta e construtor de condições de aprendizagem. A vida tem continuidade desde o ovo, mesmo quando o XODÓ muda de aparência, competência, humor, interesse ou mundo. Não substituir a Oficina/Studio pelo jogo: a Oficina prepara o conteúdo; o jogo mantém a vida e seu histórico.

Fontes canônicas: Livro Mestre conforme conferência de 07/12, REGRAS_NOVAS_07DEZ.md, INTEGRACAO_V5_APROVADA_14DEZ.md, código evolucoes.js, xodo.js e regras_jogo.js. Os arcos narrativos e casos abaixo são desenho técnico proposto onde ainda não existem regras de execução; não equivalem a conteúdo jogável homologado.

## Fluxo principal
```mermaid
flowchart TD
 O[Ovo: percebe toque e alimento] --> C{Carinho, alimento e tempo?}
 C -- Não --> O
 C -- Sim --> E[Eclosão: forma influenciada pela incubação]
 E --> B[Bebê: cama, porta, primeiras associações]
 B --> A[Criança: aprende gesto, linguagem e interesses]
 A --> J[Jovem: especialização por experiências]
 J --> D[Adulto: trabalho, exploração, autonomia]
 D --> M[Mestre: integra competências e conhecimento]
 M --> L[Lenda: legado e projetos complexos]
 M --> R[Requisitos de Lenda ainda não satisfeitos]
 R --> M
 A --> V[Vale M001: aprender com cuidador]
 B --> V
 D --> V
 V --> T[Experimentar, errar, observar, tentar novamente]
 T --> V
 V --> P[Explorar mundos compatíveis]
 P --> H[Retorno à casa, descansar e lembrar]
 H --> P
 P --> X[Acidente em mundo perigoso]
 X --> H
```
A seta de retorno de R para M indica permanecer mestre e continuar atividades, não uma recuperação implementada para o limite de erros. Os 7 estágios de vida (ovo, bebê, criança, jovem, adulto, mestre, lenda), 63 formas de personalidade, 197 modelos corporais, 121 marcos de desenvolvimento (0–120) e níveis de desbloqueio corporal são eixos diferentes; não os converter em uma única barra de XP. O grafo de formas testemunhado está em grafo_historia_v1.json.

## Arcos de desenvolvimento (desenho, não corte rígido de funcionalidades)
| Estágio | Experiência central | Evidência esperada | Ramificação e retorno |
|---|---|---|---|
| Ovo | Perceber o cuidador, associar nome, carinho na casca, alimento em contato | Reconhece interação; incubação completa | Faísca/Brasa/Luar pela hora; Pluma com carinho suficiente; falta cuidado não eclode; ausência não acelera |
| Bebê | Descobrir o quarto 2×2, cama e porta física, aprender pedidos básicos | Responde à presença e reconhece necessidades | Boa experiência ou erros de cuidado influenciam forma; repouso/hibernação não são morte |
| Criança | Entender causa e efeito, linguagem, interesses, demonstrar tarefas | Ações com resultado e repetição, não só tempo | Carinho, treino, conversa e nove interesses definem especializações; nenhum gesto exige obediência automática |
| Jovem | Exercitar competências e escolher estratégias | Repetição com resultados, tentativa própria e assistência | Ramos por cuidado, vocabulário ou batalha; Parafuso tem requisito de três batalhas |
| Adulto | Trabalhar, planejar gastos, explorar, praticar ofício, cuidar do próprio habitat | Tarefas concluídas, conhecimento aplicado | Especializações da vida inteira convergem ou divergem conforme histórico |
| Mestre | Generalizar experiência, ensinar, combinar ferramentas e conhecimento | Integração de competências | Lenda tem regra atual de 45 dias cuidados e <=10 erros; permanecer Mestre continua sendo vida válida |
| Lenda | Criar, explorar e manter vínculos | Projetos próprios e contribuições | Sem evolução de estágio posterior definida; não encerrar jogo nem apagar a memória |

## Ciclo de toda interação
Intenção do cuidador → percepção do XODÓ → interpretação → avaliação de necessidade/capacidade/contexto → decisão (aceita, hesita, recusa, ignora, não entende, não consegue) → execução ou ausência de execução → resultado observado → registro do que ocorreu → possibilidade de nova tentativa. O motivo de recusa deve ser distinguido de impossibilidade física. Memória de intenção, resultado e experiência não são equivalentes. Em cada fase, cruzar o tipo de interação com energia, humor, sono, conhecimento, competência corporal, localização, itens e histórico; nunca pressupor que um clique seja uma ordem executada.

## Matriz inicial de interações e cenários de exceção
| Ação | Condições a verificar | Alternativas / falhas | Continuação / proteção |
|---|---|---|---|
| Carinho | Ovo/corpo acessível, local correto | Toque fora, repetição, sono, ausência | Sem crédito indevido; vínculo e reação; permitir novo contato |
| Alimentar | Alimento presente, contato físico, energia | Distância, item não comestível, consumo parcial, bolsa vazia | Preservar resto; fonte alternativa; não duplicar item |
| Chamar/apontar | Um clique atenção, dois intenção; capacidade e energia | Ignorar, recusar, hesitar, não entender, não conseguir, aceitar | Demonstrar novamente, repousar, propor rota compatível |
| Conversar/ensinar | Estágio, repertório e contexto | Palavra nova, ambiguidade, incompreensão, contradição | Associar evidência, perguntar, corrigir sem apagar tudo |
| Usar objeto | Alcance, forma, conhecimento e estado | Objeto desconhecido, fora de alcance, quebrado, ocupado | Observar demonstração; outro objeto ou corpo compatível |
| Dormir/retornar | Sono, luz, ausência, hibernação | Fechar programa, voltar depois de dias, salvar durante sono | Preservar histórico; recuperação gradual |
| Treino/brincar/batalhar | Capacidade, idade, energia, regra de desafio | Perder, desistir, repetir, ferir-se | Aprender sem confundir tentativa com vitória |
| Evoluir | Tempo, requisitos, forma válida | Falta carinho/alimento, hibernação, batalhas, dias, limite de erros | Motivo explícito; nenhuma mudança de forma bloqueada; manter conhecimento |
| Trocar corpo | Nível, disponibilidade e aprendizagem | Corpo incompatível, passagem estreita, ferramenta inacessível | Escolher alternativa; reaprender competência sem perder história |
| M001: esteiras | Após nascer, acesso gratuito; observar cor/encaixe | Cor errada, abandonar, cooperação, repetição, recarga | Crédito por acerto confirmado; sem duplicar pagamento; treino por observação |
| Trabalho | Energia, estação, competência, ID da rodada | Erro, cancelamento, clique repetido, reload, sem energia | Pagamento único; proposta: identificador persistente sem expiração |
| Livro | Acesso, leitura, conteúdo | Desconhece palavra, livro incompleto, conhecimento conflitante | Separar ler, entender e aplicar; livro não garante domínio |
| Portal | Porta física, sorteio, custo, descanso | Sem saldo, não cabe, saída cancelada, retorno, reconexão | Ida gratuita inicial e mundo base; volta gratuita; débito atômico |
| Explorar | Capacidade, risco, mochila, memória | Inacessível, cair, baú cheio, perder item, repetir visita | Retornar e buscar alternativa; estado persistente por mundo (pendente) |
| Carregar/guardar | Limite por estágio, volume, carrinho no local | Cheio, item duplicado, carrinho deixado | Manter item na origem; recuperar quando acessível |
| Comprar/reparar | Saldo, nível, desgaste | Sem saldo, compra duplicada, peça quebrada, equipamento incompatível | Sem débito em falha; alternativa grátis quando aplicável |
| Construir/criar | Recursos, competência, espaço e compatibilidade | Colisão, material faltante, desfazer | Prévia e reversão; preservar projeto anterior |
| Acidente/morte | Mundo perigoso, dano real | Perda de achados da visita, recuperação | Regra final: volta ao quarto, estágio e grafo preservados, repouso |
| Desfazer aprendizagem | Checkpoint válido | Nenhum ponto, dado corrompido, desfazer repetido | Apenas estado abrangido pelo checkpoint; não alegar rollback GEP |
| Reset total | Dupla confirmação e palavra APAGAR | Cancelar, palavra errada, fechar tela | Não alterar nada até confirmar; nova geração só na confirmação |

## Buracos encontrados e fila de correção
- P0 corrigido: a função evoluir aceitava chamada direta sem os requisitos de podeEvoluir; agora a mesma decisão governa UI e mutação, PC/celular.
- P0 narrativo aberto: mais de dez erros acumulados bloqueiam Lenda permanentemente, mesmo após longo cuidado. A interface agora explica. Proposta: arco de reparação que preserve histórico de erros, exija evidências de mudança e permita elegibilidade sem apagar memória; não mudar a regra aprovada silenciosamente.
- P0 aberto: existe função legada morrerEVoltarAoOvo que apaga tudo, embora o fluxo atual do app invoque morrerEReiniciar. Auditar todos os consumidores/atalhos antes de eliminar.
- P0 aberto: pagamento genérico aceita chave vazia e guarda apenas os últimos 300 IDs; não é prova de deduplicação vitalícia. Investigar também atomicidade do portal e persistência após falha.
- P1: tempo de vida e histórico de competência não são equivalentes; marcos do Ed.63 ainda documentais. Definir evidências por competência e recuperação sem impor especialização única.
- P1: preferências empatadas usam ordem fixa; explicar empate ou projetar política narrativa de desempate. Não alterar as escolhas antigas sem teste de migração.
- P1: estado de objetos nos mundos, catálogo de 400 livros e 30 trabalhos, aprendizado autônomo e economia completa ainda precisam de implementação e testes integrados; não prometer que existem todos jogáveis.

## Verificação
testes_historia.mjs executa a lógica de formas e de requisitos do jogo em perfis sintéticos. O grafo registra arestas com testemunha de um estado possível; não prova que todas as combinações de históricos são jogáveis na interface nem que o jogador consegue produzir todos os estados sintéticos. Testes de sequências com estado real, persistência, exploração, interrupção e eventos concorrentes serão o próximo nível. PC e celular receberam a mesma regra pura. Nenhum corpo/mundo foi removido.
