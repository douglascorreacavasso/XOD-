# XODÓ e Oficina — fábrica de objetos, corpos, terrenos e catálogo da loja (06/12/2026)

*Escrito pelo Claude (infraestrutura minha, não aprendizado autônomo do Nerael). Nada foi commitado nem enviado ao GitHub.*

## O que ficou pronto

| Pedido do doug | Entrega | Onde |
|---|---|---|
| Mundos muito mais complexos, com altos e baixos, para o bichinho aprender a andar em terrenos diferentes | **60 mundos novos** (t00–t59): degraus, ladeiras, pontes, cavernas, andares, plataformas altas, planícies. Todos aparecem no catálogo da Oficina; alcance conferido só por geometria | `Studio XODO\mundos\`, gerador `ferramentas\gerador-terrenos.py` |
| Objetos com o nível visual das suas imagens (neon, dobras arredondadas) | **Desenhador 3D próprio** (campos de distância): cantos arredondados de verdade, brilho neon, luz suave, sombra no chão | `ferramentas\fabrica\sdf.py` e `modelo.py` |
| Muito mais opções de corpo, de formatos diferentes, no XODÓ e na Oficina | **197 corpos**: 80 formatos (ovo, aranha, cobra, polvo, escavadeira, guindaste, drone, libélula, tartaruga, mecha, humanoide…) + 117 modulares (base × braços/garras). Cada um com fase de 0 a 9 e prévia. No XODÓ: aba Roupas. Na Oficina: painel Fábrica | `PROGRAMA\web\corpos_v2.js`, `corpos_modelos.js`, `assets\corpos\` |
| 10 plataformas de trabalho + 3 estantes + altar de feitiços feitos na Oficina | **14 modelos** (10 plataformas, estantes pequena/média/grande, altar), 4 cores cada | `fabrica\plataformas.py`; painel Fábrica → categoria "Plataformas de trabalho e estantes" |
| Loja com ~5.000 itens (mobília e comida ≈ 1.000 + valiosos e outros) desenhados por gerador | **5.270 itens** em 30 categorias, cada um com prévia, preço, revenda (máx. 75 %), raridade, durabilidade, fase, nível mínimo e fonte | `fabrica_saida\itens\` (catálogo JSON, 5.270 prévias webp, galeria) |
| Itens na Oficina | Painel **🏭 Fábrica de objetos** na Biblioteca: 5.467 itens (loja + corpos), busca, categoria, raridade, 24 por página, coloca no terreno como peças editáveis | `js\28-fabrica.js`, `js\fabrica-data.js` |
| Textos do GPT (V31–V90) registrados | 3 documentos + pedidos originais + imagens | `E:\PROJETOS\XODO\DOCUMENTACAO\` |
| Aula para os dois programas | Seções novas nas duas aulas | `E:\PROJETOS\XODO\AULAS\` |

Os HTMLs da Oficina (`XODO_V33_PC.html`, `XODO_V33_Celular.html`, `XODO_V33_Offline.html`, 34 MB) foram recompilados com tudo isso.

## Como o catálogo foi montado (importante ler)

- Existem **cerca de 400 desenhos-base**: 38 móveis, ~40 formas de comida, 14 plataformas/estantes/altar, ~40 peças de robô, 213 funções de ferramentas, instrumentos, brinquedos, plantas, materiais, acessórios, luzes, eletrônicos, cozinha, papelaria, esportes, higiene, roupas, veículos, pelúcias, decoração, jogos, magia e terreno, mais ~60 de gemas, moedas, minérios, poções, livros, relíquias, chaves e baús.
- Cada desenho é combinado com **paletas, materiais e tamanhos** (12 a 16 paletas, 8 metais, 16 cores de gema, grande/compacto) e dá os 5.270 itens. **Não são 5.270 modelos desenhados à mão.**
- Comida: as 305 comidas do XODÓ, cada uma com a forma certa (macarrão não vira maçã) e uma **versão robô** com anel neon e o nome de robô.
- **Preços, revenda, durabilidade, raridade e fase são propostas de equilíbrio**, editáveis em `catalogo.py`. Não foram testadas em jogo. O plano econômico do GPT (V71–V90) está só documentado.
- **Atualização da noite de 06/12 (Livro Mestre):** as 10 plataformas e alguns móveis passaram a usar os preços de referência do PDF do GPT (plataformas 60 a 1.500 X$, cama 35, estante 45, sofá 60); entraram estação de carga, piscina e impressora 3D (+48 itens); cada item ganhou `nivel_min` e `fonte`. Também corrigi um defeito meu: as caixas dos móveis estavam deslocadas (pés da cama soltos) e as 656 prévias de mobília foram regeradas. Detalhes em `CRUZAMENTO_LIVRO_MESTRE_x_FABRICA_2026-12-06.md`.

## Limites e o que NÃO foi feito

1. A loja do XODÓ (tela de comprar/vender) **não foi construída**; o catálogo e a galeria existem, o jogo ainda não lê o catálogo.
2. Os corpos novos estão **todos liberados**; trancar por fase (visão e motores simples → primeira garra → 2º braço → pernas → humanoide) é a próxima etapa.
3. As roupas **não se ajustam** aos corpos novos.
4. O bichinho **não sobe** nas plataformas de trabalho; o alcance dos 60 terrenos é só geometria.
5. Na Oficina o item vira peças simples (caixa, cilindro, cone, esfera): inclinações fortes viram caixas, cápsulas diagonais viram fileiras de esferas, anéis finos somem. As prévias bonitas ficam na galeria.
6. Não testei no celular de verdade (só tamanho de celular no navegador). A versão CELULAR do XODÓ (pacote `build_celular.py`) não foi reconstruída porque outra sessão usava o script.
7. Sistema de 400 livros, camadas de evolução, editor de camadas, formato JSON de livro e os 1,5 milhão de casos de teste dos textos do GPT: **só documentados**.

## Para abrir

- Galeria (abre sem servidor, com todas as prévias): `Studio XODO\fabrica_saida\itens\galeria_itens.html`
- Oficina: `Studio XODO\XODO_V33_PC.html` → aba **Biblioteca** → painel Fábrica de objetos
- XODÓ: aba **Roupas** → seção de corpos
- Refazer tudo: `python -X utf8 ferramentas\fabrica\catalogo.py tudo`, depois `galeria.py`, `exportar_studio.py` e `ferramentas\compilar-offline.py`

## Arquivos novos da fábrica (`Studio XODO\ferramentas\fabrica\`)

`sdf.py` (desenhador), `modelo.py` (montador), `corpos.py`, `corpos_mod.py`, `exportar_corpos.py`, `moveis.py`, `plataformas.py`, `comida.py`, `itens_a.py`, `itens_b.py`, `catalogo.py`, `galeria.py`, `exportar_studio.py`, `folha.py`, `folha2.py`, `teste_folhas.py`, `comidas_nomes.json`.
Backups feitos antes de editar: `*.antes_fabrica_06dez` (index.html, index-local.html, js/16-assets.js, corpos.js, formas.js, app.js, aulas).
