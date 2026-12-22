# XODÓ — aprendizado de percurso V1 (candidato de laboratório)
Este módulo isolado aprende a **priorizar ensaios de pulo virtuais**, a partir do relatório do motor de percursos. Não comanda o personagem, não modifica economia, save, mapa, risco, rede, nem coleta informação do jogador. Nada é executado pelo jogo ou sem opt-in. A classificação geométrica original prevalece.

## Rodar
Na raiz do repositório, com Node 24 (testado em 24.24.0):
```
node SIMULACOES/aprendizado-percursos-v1/avaliar.mjs --verificar
node SIMULACOES/aprendizado-percursos-v1/controles.mjs
node PROGRAMA/ferramentas/testes_m001_v5.mjs
node PROGRAMA/ferramentas/testes_regras.mjs
```

O avaliador é um opt-in explícito. Em JS, `new LaboratorioPercursos({optIn:true,taxa:.2})` habilita aprendizado; o default é inativo. Cinco coeficientes se atualizam com gradiente logístico online, cada um limitado a [-2, 2]. O contexto usa exclusivamente atributos disponíveis depois do ensaio **andando** e antes do ensaio de pulo. Os episódios são deduplicados por identificador, até 120, e exportáveis com as arestas de contexto → ensaio; o estado é mantido somente em memória e não toca no grafo de produção.

## Resultado e limites
Fonte: 60 relatórios geométricos históricos versionados em `SIMULACOES/percursos_studio.json`. Separação por mundo, `t00..t41` para treino e `t42..t59` para holdout. Cinco sementes alteram **só a ordem de treino**; não equivalem a cinco datasets independentes. O oráculo usa comparação dos dois ensaios geométricos históricos, não telemetria de jogabilidade.

- Holdout: **18/18 positivos**, portanto sem evidência de discriminação em mundos reais sem benefício. Três controles sintéticos separados exercitam casos positivos/negativos no módulo geométrico real e não contam no holdout.
- A regra estrutural “se ficaram objetos fora do alcance andando, priorize ensaio de pulo” venceu no holdout: Brier 0, contra 0,000517 do prior do treino com suavização e cerca de 0,00895–0,00901 do candidato (menor é melhor). Todos tiveram 18/18 acertos e nenhum falso negativo, resultado insuficiente para promover.
- As regressões originais passaram: 10.000 rodadas M001; 114 verificações e 100.000 ciclos na suíte de regras. Não é homologação de telefone, Windows, física, animação ou colisão durante jogo.

**Decisão:** candidato em laboratório, sem promoção. Antes de integrar, obtenha novos mundos/seed de geometria com negativos naturais e faça holdout por família de terreno, não só por ID.
