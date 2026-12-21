<!-- PLANO-MELHORIAS-2026-12-21 -->
# STATUS — XODÓ

**Status oficial:** ATIVO — em desenvolvimento, escopo congelado
**Atualizado em:** 21/12/2026 (plano de melhorias consolidado)

**Prioridade no plano:** Contínuo

## Checklist (lista fechada — sem feature nova no meio)

- [ ] Segurar escopo até a base estabilizar
- [ ] Export/import de save em JSON versionado (`versao_save`) com validação ao importar
- [ ] Tirar número de versão do nome do programa (versão 1 só quando entregue)

## Por quê

Protege o progresso em troca de aparelho/versão e serve de ponte para o Studio.

<!-- EXECUCAO-2026-12-21 -->
## Execução 21/12/2026

- FEITO: `PROGRAMA/ferramentas/save_xodo.py` — exportar/conferir/importar o save num JSON versionado (`formato xodo-save`, `versao_save 1`, sha256), com backup antes de importar e recusa com o jogo aberto.
- Teste `ferramentas/teste_save_xodo.py` OK (inclusive arquivo adulterado, versão futura e slot com nome perigoso). O jogo não foi alterado.

---
Plano mestre: `DOCUMENTA-O-BASE/PLANO-MELHORIAS-2026-12.md`
