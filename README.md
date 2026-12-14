# ✦ XODÓ — bichinho virtual 3D que evolui

O XODÓ nasce de um ovo, recebe carinho e comida, cresce, aprende a usar o próprio corpo, trabalha, ganha moedas e atravessa a **porta dos mundos** para explorar lugares novos.

## Jogar agora (celular ou computador)

Abra no navegador: **https://douglascorreacavasso.github.io/XOD-/**

(Para o link funcionar, o GitHub Pages precisa estar ligado em *Settings → Pages → Branch: main, pasta / (root)*.)

No celular dá para usar deitado ou em pé; no menu do navegador, "Adicionar à tela inicial" deixa o jogo como um aplicativo.

## Jogar no computador sem internet

1. Clique em **Code → Download ZIP** e descompacte.
2. Dê dois cliques em **`INICIAR_XODO.bat`**. O navegador abre sozinho.
3. Deixe a janela preta aberta enquanto joga. Para sair, feche-a.

Abrir o `index.html` direto (dois cliques no arquivo) não funciona: o navegador bloqueia os módulos do jogo. Por isso existe o `INICIAR_XODO.bat`, que liga um servidorzinho só para este computador (não precisa instalar nada).

## Onde fica o que

| Pasta / arquivo | O que é |
|---|---|
| `index.html` | Tela de carregamento (bolinha + %) que abre o jogo |
| `CELULAR/` | O jogo pronto para o navegador (o mesmo serve para celular e PC) |
| `PROGRAMA/` | Versão completa do PC (`XODO.bat`), com o aprendizado ligado ao grafo |
| `PROGRAMA/web/` | Código-fonte do jogo; o `CELULAR/` é gerado a partir daqui por `build_celular.py` |
| `DOCUMENTACAO/` | Livro Mestre, regras, árvore de evolução, conferências |
| `INICIAR_XODO.bat` + `ferramentas_github/` | Jogar offline no PC |

## Como o jogo salva

- No navegador (GitHub e `INICIAR_XODO.bat`): o progresso fica no próprio navegador do aparelho. Limpar os dados do navegador apaga o bichinho.
- Na versão do PC (`PROGRAMA/XODO.bat`): fica em `PROGRAMA/DADOS/`, que não vai para o GitHub.

## Regras principais

- A porta abre; toque de novo e ele anda até ela e puxa a alavanca. Um dado de 100 lados sorteia o mundo e o preço da ida. A 1ª viagem e a volta são grátis.
- Um toque no chão chama a atenção; dois toques pedem para ele ir até lá. Ele decide: pode ir, hesitar ou recusar.
- Morrer em um mundo faz ele recomeçar no quarto, zonzo por alguns minutos, sem perder o que aprendeu.
- Detalhes: `DOCUMENTACAO/REGRAS_NOVAS_07DEZ.md` e `DOCUMENTACAO/CONFERENCIA_LIVRO_MESTRE_x_JOGO_07DEZ.md`.

## Para quem mexe no código

Depois de alterar `PROGRAMA/web/`, gere de novo a versão do navegador:

```
python PROGRAMA/build_celular.py
```

Isso atualiza `CELULAR/` e o `index.html` da raiz. Testes das regras: `node PROGRAMA/ferramentas/testes_regras.mjs 100000`.

## Integração V5 (14/12/2026)

M001 gratuito, estação de trabalho, árvore cumulativa, referências de 413 mundos e 121 marcos. Consulte [o relatório de integração, testes e limites](DOCUMENTACAO/INTEGRACAO_V5_APROVADA_14DEZ.md). A geometria jogável é paramétrica, não o GLB integral; a física vertical e a homologação em dispositivos reais seguem pendentes.
