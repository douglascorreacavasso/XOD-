# XODÓ Studio V32 — resumo que o doug recebeu do GPT (guardado em 06/12/2026)

Texto e imagens que o doug colou. É o trabalho dele com o GPT; aqui só fica registrado, com o que o XODÓ já usa e o que falta. As 8 imagens estão em `studio_v32_imagens\`.

## O que o GPT disse que fez na V32
1. **Seleção das ferramentas**: Selecionar área (marca o território), terreno (marca o chão), peça (abre as configurações da peça) e várias peças (por arrasto, sem o terreno). Entrar no menu Peça desativa a seleção de terreno/território; peça válida já selecionada continua.
2. **Três tipos de camada**, antes confundidos: *evolutiva* (quando o objeto passa a existir; padrão nível 0 = aparece já; revelação por proximidade desligada por padrão nos testes), *de textura* (imagens/desenhos/pinturas sobrepostos) e *altura física* (posição vertical, plataforma ou andar). Exemplo: cubo nível 0, baú de moedas nível 5, livro de conhecimento nível 10, criatura de exploração nível 20. (imagem 01 mostra o ciclo de trajetória; 03 mostra as camadas de altura Superfície / Caverna I / Caverna II)
3. **Tamagotchi padrão = ovo pequeno sem pernas, 0,35 × 0,35 unidade**, que não muda de tamanho com a câmera. Nascimento: sobre o cubo se só houver cubo; sobre o terreno se houver chão; no ponto de chegada se houver porta; sobre a peça selecionada se o doug pedir; sem superfície, não inicia e explica. O cubo sobrevive a acrescentar o chão depois.
4. **Rotação livre** de rampas, paredes, plataformas, móveis e grupos (Q/E ou botões ±90°), com checagem de limites e colisão.
5. **Renderização 3D por profundidade** (antes era ordenação aproximada, o que fazia uma parede aparecer sobre outra e o personagem aparecer através de sólidos). O gerador agora preserva os trechos válidos de uma parede quando ela esbarra em objeto. (imagem 08)
6. **Céu, iluminação e sombras**: diurna, noturna, pôr do sol, ambiente misterioso; cor do céu, intensidade, ambiente, direção e altura da luz, sombras e quais objetos as projetam. (imagem 07)
7. **Desfazer/refazer**: Ctrl+Z, Ctrl+Shift+Z ou Ctrl+Y; botões no celular.
8. **Continuar o teste de onde parou**: continuar / começar da entrada / exportar-importar ponto salvo; revalida a posição se o mundo mudou.
9. **Balões explicativos** que não deslocam os botões.
10. **Interfaces separadas** PC e celular (imagens 05 e 06), mesma estrutura de projetos; detecção automática.
11. **Bancada de testes**: 42/42 regressão, 51/51 seleção/camadas/escala/nascimento, 300/300 plantas aleatórias, 31.422 comparações de colisão, 93 verificações no navegador; mundos 310 e cômodos 400 preservados; ZIP de 19,2 MB modular.
12. Também (da V33, já documentada): território livre de 2×2 até 30×30 e além (imagem 04), aba Móveis com ateliê (imagem 02), trajetória cíclica com vários estados (imagem 01).

## Limites que o próprio GPT admite
Sem teste em aparelho físico; colisão de formas irregulares aproximada; corpos articulados ainda sem todos os motores independentes; publicação por HTTP não homologada; 310 mundos e 400 cômodos preservados **sem** refazer a arte.

## Comentário do doug sobre a oclusão (parede)
Bichinho atrás de parede **não deve sumir por completo**: deve aparecer um **círculo pulsante em volta dele** para saber que está atrás. O problema grave não era só esse: era **parede parecendo ficar em cima da outra** ao mudar o ângulo (as duas apareciam juntas, e o personagem caía numa região onde se viam as duas paredes e ele, "visão quadridimensional"). Isso é erro de ordem de desenho e **toda a geração das paredes deve ser corrigida**.

## O que o XODÓ já faz com isso (06/12)
- O XODÓ desenha em Three.js com buffer de profundidade, então não tem o defeito de parede sobre parede. Conferi na visita aos mundos do Studio.
- **Novo hoje:** quando há peça do mundo entre a câmera e o bichinho, aparece um **anel rosa pulsante** em volta dele (desenhado por cima das peças); some quando a visão fica livre. Verificado na tela. Código: `oclusaoAnel` em `web/app.js`.
- Ovo pequeno como padrão: o XODÓ já nasce como ovo (estágio ovo) e a escala do corpo independe da câmera.

## Ainda não está no jogo / no Studio (aguarda o doug dizer)
- **Camada evolutiva** (objeto só aparece em certo nível): o XODÓ tem níveis de evolução, mas peças do Studio não os usam ainda. Dá para ligar `minLevel`/regras da peça ao nível do bichinho.
- Céu/iluminação por mundo (diurna, noturna, pôr do sol) e os mecanismos móveis (labirinto vivo, plataformas que embarcam).
- Correção das paredes **dentro do Studio** (o código dele é do GPT; posso corrigir na pasta `Documents\GitHub\Studio XODO` se você mandar).
