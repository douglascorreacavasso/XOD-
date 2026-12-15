# V6 — primeira rodada P0 (15/12/2026)
Base: ee652ec4484e9348f627033c835cd0d774eaebe0.

Alterações: preservar dados originais de objetos e metadados dos mundos no importador; rejeitar trabalho sem chave; manter histórico de pagamentos novos além de 300 (não recupera chaves antigas já descartadas); limitar desgaste a peças ativas; medir deslocamento aceito no laço de movimento antes de contabilizar tempo de desgaste.

Verificação executada: 1007 asserções em bancada JS, com módulos puros transformados para execução em isolado; inclui mil pedidos e replay de pedido antigo, mudança de locomoção, cópia independente de metadados. O teste Node foi incluído para reprodução, mas não executado em checkout completo. O loop de jogo, salvamento em dispositivo, regressão geral, build CELULAR e consumo funcional dos metadados ainda precisam ser homologados. O histórico sem limite aumenta o tamanho do save. Não recuperar pagamentos esquecidos nem simular que foram recuperados.

Pendentes P0: idempotência/estorno integral do portal, retorno físico e recuperação, oficina de manutenção, correspondência documental entre catálogos. P1–P3: camadas ambientais persistentes, quarto, museus, fluxos individuais, economia e aprendizagem integradas, memória, física, otimização e distribuição. Não mesclar sem validar regressões em PC e celular.

## Segunda rodada na branch
Reserva identificada e estorno único; pagamento após chegada à porta, primeira viagem consumida apenas na abertura bem-sucedida; correção de limites de movimento nos mundos; falha explícita de entrada bloqueada; retorno físico com verificação de distância e recuperação emergencial gratuita diferenciada. 10 asserções de funções puras de reserva/estorno executadas em JS. Não foi executado o navegador nem a migração do save em runtime. O fluxo de portal e recuperação exige revisão de interrupções assíncronas, testes reais e validação de todos os mundos. A reserva direta por API de depuração e oficina de manutenção ainda devem ser revisadas. Não mesclar ainda.

## Terceira rodada: oficina piloto
Acesso gratuito, bancada física com área de serviço, reparo apenas no mundo correto e ao alcance da estação, peças guardadas identificadas e protegidas, transporte emergencial explicitamente escolhido para corpo imobilizado. 213 verificações de lógica e amostragem do caminho/entrada/área de retorno com o colisor atual (não é teste de navegador nem comprovação física 3D). O reparo ainda é restauração paramétrica, não desmontagem, troca individual ou estoque físico. A oficina é piloto, não homologação integral da manutenção.
