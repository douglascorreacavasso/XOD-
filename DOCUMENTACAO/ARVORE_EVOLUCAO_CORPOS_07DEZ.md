# Árvore de evolução dos corpos do XODÓ (07/12/2026)

Cada corpo só abre no nível indicado (trava por nível; fase 0–9). "Vem de" = corpo da fase anterior com o mesmo jeito de andar (quando existe).

| Fase | Nível mínimo | Corpos |
|---:|---:|---:|
| 0 | 0 | 10 |
| 1 | 0 | 15 |
| 2 | 4 | 13 |
| 3 | 9 | 18 |
| 4 | 16 | 23 |
| 5 | 31 | 23 |
| 6 | 47 | 24 |
| 7 | 63 | 30 |
| 8 | 79 | 21 |
| 9 | 95 | 20 |

## Andar: pernas (72)

- **Fase 2 · nível 4**: Duas pernas + Olho sensor (m_pernas2_sensor ← c_duas_rodas_0); Quatro pernas + Olho sensor (m_pernas4_sensor ← c_duas_rodas_0)
- **Fase 3 · nível 9**: Lagarta (c_lagarta_0 ← m_pernas2_sensor); Lagarta (var. 2) (c_lagarta_1 ← m_pernas2_sensor); Tartaruga (c_tartaruga_0 ← m_pernas2_sensor); Duas pernas + Cabeça (m_pernas2_cabeca ← m_pernas2_sensor); Quatro pernas + Cabeça (m_pernas4_cabeca ← m_pernas2_sensor); Seis pernas + Olho sensor (m_pernas6_sensor ← m_pernas2_sensor); Oito pernas + Olho sensor (m_pernas8_sensor ← m_pernas2_sensor)
- **Fase 4 · nível 16**: Pernas simples (c_pernas_simples_0 ← c_lagarta_0); Pernas simples (var. 2) (c_pernas_simples_1 ← c_lagarta_0); Pernas simples (var. 3) (c_pernas_simples_2 ← c_lagarta_0); Caranguejo (c_garras_caranguejo_0 ← c_lagarta_0); Tatu (c_tatu_0 ← c_lagarta_0); Seis pernas + Cabeça (m_pernas6_cabeca ← m_pernas2_cabeca); Oito pernas + Cabeça (m_pernas8_cabeca ← m_pernas2_cabeca)
- **Fase 5 · nível 31**: Quatro pernas (c_quatro_pernas_0 ← c_pernas_simples_0); Quatro pernas (var. 2) (c_quatro_pernas_1 ← c_pernas_simples_0); Quatro pernas (var. 3) (c_quatro_pernas_2 ← c_pernas_simples_0); Seis pernas (c_seis_pernas_0 ← c_pernas_simples_0); Tripé (c_tripe_0 ← c_pernas_simples_0); Gato robô (c_gato_0 ← c_pernas_simples_0); Duas pernas + Garra (m_pernas2_garra ← m_pernas6_cabeca); Quatro pernas + Garra (m_pernas4_garra ← m_pernas6_cabeca)
- **Fase 6 · nível 47**: Oito pernas (aranha) (c_oito_pernas_0 ← c_quatro_pernas_0); Humanoide inicial (c_humanoide_inicial_0 ← c_quatro_pernas_0); Humanoide inicial (var. 2) (c_humanoide_inicial_1 ← c_quatro_pernas_0); Pássaro (c_passaro_0 ← c_quatro_pernas_0); Aranha-esfera (c_aranha_esfera_0 ← c_quatro_pernas_0); Duas pernas + Braços (m_pernas2_bracos ← m_pernas2_garra); Quatro pernas + Braços (m_pernas4_bracos ← m_pernas2_garra); Seis pernas + Garra (m_pernas6_garra ← m_pernas2_garra); Oito pernas + Garra (m_pernas8_garra ← m_pernas2_garra)
- **Fase 7 · nível 63**: Polvo (c_polvo_0 ← c_oito_pernas_0); Polvo (var. 2) (c_polvo_1 ← c_oito_pernas_0); Polvo (var. 3) (c_polvo_2 ← c_oito_pernas_0); Escorpião (c_escorpiao_0 ← c_oito_pernas_0); Duas pernas + Duas garras (m_pernas2_garras2 ← m_pernas2_bracos); Duas pernas + Guindaste (m_pernas2_guindaste ← m_pernas2_bracos); Quatro pernas + Duas garras (m_pernas4_garras2 ← m_pernas2_bracos); Quatro pernas + Guindaste (m_pernas4_guindaste ← m_pernas2_bracos); Seis pernas + Braços (m_pernas6_bracos ← m_pernas2_bracos); Oito pernas + Braços (m_pernas8_bracos ← m_pernas2_bracos)
- **Fase 8 · nível 79**: Humanoide completo (c_humanoide_completo_0 ← c_polvo_0); Humanoide completo (var. 2) (c_humanoide_completo_1 ← c_polvo_0); Humanoide completo (var. 3) (c_humanoide_completo_2 ← c_polvo_0); Humanoide completo (var. 4) (c_humanoide_completo_3 ← c_polvo_0); Híbrido centauro (c_hibrido_0 ← c_polvo_0); Híbrido centauro (var. 2) (c_hibrido_1 ← c_polvo_0); Duas pernas + Canhões (m_pernas2_canhao ← m_pernas2_garras2); Duas pernas + Asas (m_pernas2_asas ← m_pernas2_garras2); Quatro pernas + Canhões (m_pernas4_canhao ← m_pernas2_garras2); Quatro pernas + Asas (m_pernas4_asas ← m_pernas2_garras2); Seis pernas + Duas garras (m_pernas6_garras2 ← m_pernas2_garras2); Seis pernas + Guindaste (m_pernas6_guindaste ← m_pernas2_garras2); Oito pernas + Duas garras (m_pernas8_garras2 ← m_pernas2_garras2); Oito pernas + Guindaste (m_pernas8_guindaste ← m_pernas2_garras2)
- **Fase 9 · nível 95**: Mecha pesado (c_mecha_0 ← c_humanoide_completo_0); Mecha pesado (var. 2) (c_mecha_1 ← c_humanoide_completo_0); Mecha pesado (var. 3) (c_mecha_2 ← c_humanoide_completo_0); Duas pernas + Torso (m_pernas2_torso ← m_pernas2_canhao); Duas pernas + Multibraços (m_pernas2_multi ← m_pernas2_canhao); Quatro pernas + Torso (m_pernas4_torso ← m_pernas2_canhao); Quatro pernas + Multibraços (m_pernas4_multi ← m_pernas2_canhao); Seis pernas + Torso (m_pernas6_torso ← m_pernas2_canhao); Seis pernas + Multibraços (m_pernas6_multi ← m_pernas2_canhao); Seis pernas + Canhões (m_pernas6_canhao ← m_pernas2_canhao); Seis pernas + Asas (m_pernas6_asas ← m_pernas2_canhao); Oito pernas + Torso (m_pernas8_torso ← m_pernas2_canhao); Oito pernas + Multibraços (m_pernas8_multi ← m_pernas2_canhao); Oito pernas + Canhões (m_pernas8_canhao ← m_pernas2_canhao); Oito pernas + Asas (m_pernas8_asas ← m_pernas2_canhao)

## Andar: rodas (47)

- **Fase 0 · nível 0**: Duas rodas + Olho sensor (m_rodas2_sensor); Quatro rodas + Olho sensor (m_rodas4_sensor)
- **Fase 1 · nível 0**: Duas rodas (c_duas_rodas_0 ← m_rodas2_sensor); Duas rodas (var. 2) (c_duas_rodas_1 ← m_rodas2_sensor); Duas rodas (var. 3) (c_duas_rodas_2 ← m_rodas2_sensor); Duas rodas (var. 4) (c_duas_rodas_3 ← m_rodas2_sensor); Quatro rodas (c_quatro_rodas_0 ← m_rodas2_sensor); Quatro rodas (var. 2) (c_quatro_rodas_1 ← m_rodas2_sensor); Quatro rodas (var. 3) (c_quatro_rodas_2 ← m_rodas2_sensor); Duas rodas + Cabeça (m_rodas2_cabeca ← m_rodas2_sensor); Quatro rodas + Cabeça (m_rodas4_cabeca ← m_rodas2_sensor); Seis rodas + Olho sensor (m_rodas6_sensor ← m_rodas2_sensor)
- **Fase 2 · nível 4**: Seis rodas (rover) (c_seis_rodas_0 ← c_duas_rodas_0); Seis rodas (rover) (var. 2) (c_seis_rodas_1 ← c_duas_rodas_0); Corpo de blocos (c_blocos_0 ← c_duas_rodas_0); Seis rodas + Cabeça (m_rodas6_cabeca ← m_rodas2_cabeca)
- **Fase 3 · nível 9**: Braços e rodas (c_bracos_rodas_0 ← c_seis_rodas_0); Braços e rodas (var. 2) (c_bracos_rodas_1 ← c_seis_rodas_0); Guincho (c_guincho_0 ← c_seis_rodas_0); Duas rodas + Garra (m_rodas2_garra ← m_rodas6_cabeca); Quatro rodas + Garra (m_rodas4_garra ← m_rodas6_cabeca)
- **Fase 4 · nível 16**: Braços de garra (c_bracos_garras_0 ← c_bracos_rodas_0); Empilhadeira (c_empilhadeira_0 ← c_bracos_rodas_0); Totem de módulos (c_totem_0 ← c_bracos_rodas_0); Totem de módulos (var. 2) (c_totem_1 ← c_bracos_rodas_0); Totem de módulos (var. 3) (c_totem_2 ← c_bracos_rodas_0); Duas rodas + Braços (m_rodas2_bracos ← m_rodas2_garra); Quatro rodas + Braços (m_rodas4_bracos ← m_rodas2_garra); Seis rodas + Garra (m_rodas6_garra ← m_rodas2_garra)
- **Fase 5 · nível 31**: Defensor com escudo (c_escudo_0 ← c_bracos_garras_0); Duas rodas + Duas garras (m_rodas2_garras2 ← m_rodas2_bracos); Quatro rodas + Duas garras (m_rodas4_garras2 ← m_rodas2_bracos); Quatro rodas + Guindaste (m_rodas4_guindaste ← m_rodas2_bracos); Seis rodas + Braços (m_rodas6_bracos ← m_rodas2_bracos)
- **Fase 6 · nível 47**: Duas rodas + Canhões (m_rodas2_canhao ← m_rodas2_garras2); Duas rodas + Asas (m_rodas2_asas ← m_rodas2_garras2); Quatro rodas + Canhões (m_rodas4_canhao ← m_rodas2_garras2); Quatro rodas + Asas (m_rodas4_asas ← m_rodas2_garras2); Seis rodas + Duas garras (m_rodas6_garras2 ← m_rodas2_garras2); Seis rodas + Guindaste (m_rodas6_guindaste ← m_rodas2_garras2)
- **Fase 7 · nível 63**: Duas rodas + Torso (m_rodas2_torso ← m_rodas2_canhao); Quatro rodas + Torso (m_rodas4_torso ← m_rodas2_canhao); Quatro rodas + Multibraços (m_rodas4_multi ← m_rodas2_canhao); Seis rodas + Canhões (m_rodas6_canhao ← m_rodas2_canhao); Seis rodas + Asas (m_rodas6_asas ← m_rodas2_canhao)
- **Fase 8 · nível 79**: Seis rodas + Torso (m_rodas6_torso ← m_rodas2_torso); Seis rodas + Multibraços (m_rodas6_multi ← m_rodas2_torso)

## Andar: esteira (15)

- **Fase 1 · nível 0**: Esteiras + Olho sensor (m_esteiras_sensor ← c_ovo_0)
- **Fase 2 · nível 4**: Esteiras (c_esteiras_0 ← m_esteiras_sensor); Esteiras (var. 2) (c_esteiras_1 ← m_esteiras_sensor); Esteiras + Cabeça (m_esteiras_cabeca ← m_esteiras_sensor)
- **Fase 3 · nível 9**: Esteira com garra (c_esteira_garra_0 ← c_esteiras_0)
- **Fase 4 · nível 16**: Esteiras + Garra (m_esteiras_garra ← c_esteira_garra_0)
- **Fase 5 · nível 31**: Guindaste (c_guindaste_0 ← m_esteiras_garra); Escavadeira (c_escavadeira_0 ← m_esteiras_garra); Esteiras + Braços (m_esteiras_bracos ← m_esteiras_garra)
- **Fase 6 · nível 47**: Esteiras + Duas garras (m_esteiras_garras2 ← m_esteiras_bracos); Esteiras + Guindaste (m_esteiras_guindaste ← m_esteiras_bracos)
- **Fase 7 · nível 63**: Esteiras + Canhões (m_esteiras_canhao ← m_esteiras_garras2); Esteiras + Asas (m_esteiras_asas ← m_esteiras_garras2)
- **Fase 8 · nível 79**: Esteiras + Torso (m_esteiras_torso ← m_esteiras_canhao); Esteiras + Multibraços (m_esteiras_multi ← m_esteiras_canhao)

## Andar: voo (12)

- **Fase 3 · nível 9**: Hélices + Olho sensor (m_helices_sensor ← c_seis_rodas_0)
- **Fase 4 · nível 16**: Hélices + Cabeça (m_helices_cabeca ← m_helices_sensor)
- **Fase 6 · nível 47**: Hélices + Garra (m_helices_garra ← m_helices_cabeca)
- **Fase 7 · nível 63**: Drone (c_drone_0 ← m_helices_garra); Drone (var. 2) (c_drone_1 ← m_helices_garra); Drone (var. 3) (c_drone_2 ← m_helices_garra); Libélula (c_libelula_0 ← m_helices_garra); Hélices + Braços (m_helices_bracos ← m_helices_garra)
- **Fase 8 · nível 79**: Hélices + Duas garras (m_helices_garras2 ← m_helices_bracos)
- **Fase 9 · nível 95**: Hélices + Multibraços (m_helices_multi ← m_helices_garras2); Hélices + Canhões (m_helices_canhao ← m_helices_garras2); Hélices + Asas (m_helices_asas ← m_helices_garras2)

## Andar: flutuar (11)

- **Fase 2 · nível 4**: Disco flutuante + Olho sensor (m_disco_sensor ← c_duas_rodas_0)
- **Fase 3 · nível 9**: Disco flutuante + Cabeça (m_disco_cabeca ← m_disco_sensor)
- **Fase 5 · nível 31**: Disco flutuante + Garra (m_disco_garra ← m_disco_cabeca)
- **Fase 6 · nível 47**: Disco flutuante (c_disco_0 ← m_disco_garra); Cabeça flutuante (c_cabeca_flutuante_0 ← m_disco_garra); Disco flutuante + Braços (m_disco_bracos ← m_disco_garra)
- **Fase 7 · nível 63**: Disco flutuante + Duas garras (m_disco_garras2 ← m_disco_bracos)
- **Fase 8 · nível 79**: Disco flutuante + Canhões (m_disco_canhao ← m_disco_garras2); Disco flutuante + Asas (m_disco_asas ← m_disco_garras2)
- **Fase 9 · nível 95**: Disco flutuante + Torso (m_disco_torso ← m_disco_canhao); Disco flutuante + Multibraços (m_disco_multi ← m_disco_canhao)

## Andar: salto (9)

- **Fase 1 · nível 0**: Mola saltadora + Olho sensor (m_mola_sensor ← c_ovo_0)
- **Fase 2 · nível 4**: Cubo saltador (c_cubo_saltador_0 ← m_mola_sensor); Pogo saltador (c_pogo_0 ← m_mola_sensor); Mola saltadora + Cabeça (m_mola_cabeca ← m_mola_sensor)
- **Fase 4 · nível 16**: Mola saltadora + Garra (m_mola_garra ← m_mola_cabeca)
- **Fase 5 · nível 31**: Mola saltadora + Braços (m_mola_bracos ← m_mola_garra)
- **Fase 6 · nível 47**: Mola saltadora + Duas garras (m_mola_garras2 ← m_mola_bracos)
- **Fase 7 · nível 63**: Mola saltadora + Canhões (m_mola_canhao ← m_mola_garras2); Mola saltadora + Asas (m_mola_asas ← m_mola_garras2)

## Andar: rolar (8)

- **Fase 0 · nível 0**: Bola rolante + Olho sensor (m_bola_sensor)
- **Fase 1 · nível 0**: Bola rolante (c_bola_rolante_0 ← m_bola_sensor); Bola rolante + Cabeça (m_bola_cabeca ← m_bola_sensor)
- **Fase 3 · nível 9**: Bola rolante + Garra (m_bola_garra ← m_bola_cabeca)
- **Fase 4 · nível 16**: Bola rolante + Braços (m_bola_bracos ← m_bola_garra)
- **Fase 5 · nível 31**: Bola rolante + Duas garras (m_bola_garras2 ← m_bola_bracos)
- **Fase 6 · nível 47**: Bola rolante + Asas (m_bola_asas ← m_bola_garras2)
- **Fase 7 · nível 63**: Bola rolante + Torso (m_bola_torso ← m_bola_asas)

## Andar: trilho (8)

- **Fase 0 · nível 0**: Trilho + Olho sensor (m_trilho_sensor)
- **Fase 1 · nível 0**: Trilho + Cabeça (m_trilho_cabeca ← m_trilho_sensor)
- **Fase 3 · nível 9**: Trilho + Garra (m_trilho_garra ← m_trilho_cabeca)
- **Fase 4 · nível 16**: Trilho + Braços (m_trilho_bracos ← m_trilho_garra)
- **Fase 5 · nível 31**: Trilho + Duas garras (m_trilho_garras2 ← m_trilho_bracos); Trilho + Guindaste (m_trilho_guindaste ← m_trilho_bracos)
- **Fase 6 · nível 47**: Trilho + Canhões (m_trilho_canhao ← m_trilho_garras2)
- **Fase 7 · nível 63**: Trilho + Multibraços (m_trilho_multi ← m_trilho_canhao)

## Andar: fixo (5)

- **Fase 3 · nível 9**: Bot-bancada (c_bancada_0 ← c_seis_rodas_0)
- **Fase 4 · nível 16**: Braços articulados (c_bracos_articulados_0 ← c_bancada_0)
- **Fase 7 · nível 63**: Manipulador múltiplo (c_multi_manipulador_0 ← c_bracos_articulados_0); Manipulador múltiplo (var. 2) (c_multi_manipulador_1 ← c_bracos_articulados_0); Manipulador múltiplo (var. 3) (c_multi_manipulador_2 ← c_bracos_articulados_0)

## Andar: nenhuma (4)

- **Fase 0 · nível 0**: Ovo sensorial (c_ovo_0); Ovo sensorial (var. 2) (c_ovo_1); Ovo sensorial (var. 3) (c_ovo_2); Ovo sensorial (var. 4) (c_ovo_3)

## Andar: balanço (2)

- **Fase 0 · nível 0**: Corpo oscilante (c_oscilante_0); Corpo oscilante (var. 2) (c_oscilante_1)

## Andar: serpentear (2)

- **Fase 4 · nível 16**: Cobra (c_cobra_0 ← c_esteira_garra_0); Cobra (var. 2) (c_cobra_1 ← c_esteira_garra_0)

## Andar: água (2)

- **Fase 5 · nível 31**: Lancha (c_lancha_0 ← c_bracos_garras_0); Peixe (c_peixe_0 ← c_bracos_garras_0)

