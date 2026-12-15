# V6 — primeira rodada P0 (15/12/2026)
Base: ee652ec4484e9348f627033c835cd0d774eaebe0.

Alterações: preservar dados originais de objetos e metadados dos mundos no importador; rejeitar trabalho sem chave; manter histórico de pagamentos novos além de 300 (não recupera chaves antigas já descartadas); limitar desgaste a peças ativas; medir deslocamento aceito no laço de movimento antes de contabilizar tempo de desgaste.

Verificação executada: 1007 asserções em bancada JS, com módulos puros transformados para execução em isolado; inclui mil pedidos e replay de pedido antigo, mudança de locomoção, cópia independente de metadados. O teste Node foi incluído para reprodução, mas não executado em checkout completo. O loop de jogo, salvamento em dispositivo, regressão geral, build CELULAR e consumo funcional dos metadados ainda precisam ser homologados. O histórico sem limite aumenta o tamanho do save. Não recuperar pagamentos esquecidos nem simular que foram recuperados.

Pendentes P0: idempotência/estorno integral do portal, retorno físico e recuperação, oficina de manutenção, correspondência documental entre catálogos. P1–P3: camadas ambientais persistentes, quarto, museus, fluxos individuais, economia e aprendizagem integradas, memória, física, otimização e distribuição. Não mesclar sem validar regressões em PC e celular.
