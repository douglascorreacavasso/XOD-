// evolucoes.js — árvore de evolução ampliada do XODÓ (01/12/2026, a pedido do doug: "muito mais opções de evolução").
// Lógica pura (sem tela), usada pelo xodo.js e pelos testes. Todas as formas são originais (nenhuma copia personagem de fora).
// Ideia (estilo Digimon/Tamagotchi): a forma depende de COMO você cuidou (erros, treino, carinho, conversa) e agora também
// do que ele FEZ no quarto (música, livro, jardim, arte, tecnologia, esporte, sono, comida, limpeza), medido pelos objetos que usou.

export const INTERESSES = ['musica', 'livro', 'jardim', 'arte', 'tecno', 'esporte', 'sono', 'comida', 'limpeza'];
export const NOME_INTERESSE = { musica: 'música', livro: 'leitura', jardim: 'jardinagem', arte: 'arte', tecno: 'tecnologia', esporte: 'esporte', sono: 'sono', comida: 'comida', limpeza: 'limpeza' };

// ---- gerador compacto de formas: (estágio, nome, descrição, tipo, cor, cor2, tam, extras)
const F = (estagio, nome, desc, tipo, cor, cor2, tam, extras = {}) => ({ estagio, nome, desc, corpo: { tipo, cor, cor2, tam, rosto: 'xodo', ...extras } });

export const FORMAS_EXTRA = {
  // ---- bebês (quem nasce de manhã, de tarde, de noite, ou com muito carinho na cápsula)
  brasa:       F('bebe', 'Brasa', 'Nasceu de tarde: quentinho, cor de brasa. Só fala "bip" e "mã".', 'bola', '#ffb08a', '#e0562f', 40, { antena: true }),
  luar:        F('bebe', 'Luar', 'Nasceu de noite: azulzinho e sonolento, com antena de lua.', 'bola', '#c9d6ff', '#4a5bc4', 40, { antena: true }),
  pluma:       F('bebe', 'Pluma', 'Recebeu muito carinho ainda na cápsula: fofinho, de orelhinhas.', 'bola', '#fff0f5', '#f08cb4', 40, { orelhas: true }),
  // ---- crianças (uma boa e uma "largada" para cada bebê novo)
  fagulha:     F('crianca', 'Fagulha', 'Bem cuidada: faísca de energia, não para quieta.', 'bola', '#ffd0a8', '#e0562f', 54, { pes: true, orelhas: true }),
  carvaozinho: F('crianca', 'Carvãozinho', 'Cresceu meio largado: sujinho e teimoso, mas leal.', 'caixa', '#8a7f78', '#c0502a', 54, { pes: true, antena: true }),
  estrelinha:  F('crianca', 'Estrelinha', 'Bem cuidada: sonhadora, brilha no escuro.', 'bola', '#dfe6ff', '#6a78e0', 54, { pes: true, antena: true }),
  nevoeiro:    F('crianca', 'Nevoeiro', 'Cresceu largado: quietinho e misterioso, parece névoa.', 'redonda', '#a9b3c9', '#4a5470', 54, { pes: true }),
  algodao:     F('crianca', 'Algodão', 'Bem cuidada: macia, só quer colo.', 'bola', '#ffffff', '#f4a6c6', 54, { pes: true, orelhas: true }),
  penugem:     F('crianca', 'Penugem', 'Cresceu largada: eriçada, mas se derrete com um carinho.', 'redonda', '#e8dccb', '#b08a68', 54, { pes: true, orelhas: true }),
  // ---- jovens (pelo que mais fez: carinho/treino/conversa como antes + 9 interesses no quarto + 3 hábitos)
  violinha:    F('jovem', 'Violinha', 'Muita música: vive cantarolando e batucando.', 'redonda', '#ffd9a8', '#c46a1a', 70, { bracos: true, pes: true, fones: true }),
  ledor:       F('jovem', 'Ledor', 'Muita leitura: óculos de lente grande e cabeça cheia de histórias.', 'caixa', '#d9c9ff', '#6a4bc4', 70, { bracos: true, pes: true, oculos: true }),
  brotinho:    F('jovem', 'Brotinho', 'Muita jardinagem: cresceu uma folhinha na cabeça.', 'bola', '#c8f0c8', '#3fa860', 70, { bracos: true, pes: true, helice: true }),
  pincel:      F('jovem', 'Pincel', 'Muita arte: boina torta e as mãos sempre sujas de tinta.', 'bola', '#ffd6e0', '#d84a7c', 70, { bracos: true, pes: true, chapeu: 'boina' }),
  pixel:       F('jovem', 'Pixel', 'Muita tecnologia: corpo quadradinho, olhos de tela.', 'tv', '#bfe3ff', '#2f7fd8', 70, { bracos: true, pes: true, antena: true }),
  saltitao:    F('jovem', 'Saltitão', 'Muito esporte: molas nas pernas e rabinho de corrida.', 'redonda', '#d4ffd0', '#38a838', 70, { pernas: true, cauda: true }),
  corujinha:   F('jovem', 'Corujinha', 'Dorme bem e vive à noite: asinhas e olhos enormes.', 'bola', '#e0d4c0', '#7a5c3a', 70, { bracos: true, pes: true, asas: true }),
  gulosinho:   F('jovem', 'Gulosinho', 'Come de tudo: redondo, feliz e sempre com fome.', 'bola', '#ffe3b0', '#e08a1a', 76, { bracos: true, pes: true }),
  faxineiro:   F('jovem', 'Faxineirinho', 'Adora limpeza: brilha de tão limpo, com espanador de antena.', 'caixa', '#d8f6f6', '#2aa9a9', 70, { bracos: true, pes: true, antena: true }),
  // ---- adultos (dois ramos para cada jovem novo: bem cuidado / com erros)
  cantarolo:   F('adulto', 'Cantarolo', 'Voz de rádio: anima a casa inteira.', 'redonda', '#ffe0b8', '#c46a1a', 92, { bracos: true, pes: true, fones: true, base: true }),
  zumbidor:    F('adulto', 'Zumbidor', 'Cantou demais e sem afinar: zumbe o dia todo.', 'redonda', '#c9b08a', '#5a3a1a', 88, { bracos: true, pes: true, fones: true }),
  sabichao:    F('adulto', 'Sabichão', 'Leu a biblioteca inteira e ainda sabe explicar.', 'caixa', '#dccfff', '#5a3fb8', 92, { bracos: true, pes: true, oculos: true, base: true }),
  distraido:   F('adulto', 'Distraído', 'Leu muito, cuidou pouco: esquece onde deixou os óculos.', 'caixa', '#bba8d8', '#4a3a80', 88, { bracos: true, pes: true, oculos: true }),
  girassolzao: F('adulto', 'Girassolzão', 'Jardim florido: acompanha o sol com a cabeça.', 'bola', '#fff0a8', '#2f9a4a', 92, { bracos: true, pes: true, helice: true, base: true }),
  trepadeira:  F('adulto', 'Trepadeira', 'Jardim bagunçado: folhas pra todo lado.', 'bola', '#a8d8a0', '#2a6a38', 88, { bracos: true, pes: true, helice: true }),
  pintor:      F('adulto', 'Pintor', 'Faz quadros de verdade, de boina e tudo.', 'bola', '#ffd0e0', '#c43a78', 92, { bracos: true, pes: true, chapeu: 'boina', base: true }),
  rabiscador:  F('adulto', 'Rabiscador', 'Rabisca tudo, até a parede. Ainda dá pra melhorar!', 'bola', '#e8b8c8', '#8a3a58', 88, { bracos: true, pes: true, chapeu: 'boina' }),
  androide:    F('adulto', 'Androide', 'Sistema redondinho: conta, desenha e joga xadrez.', 'tv', '#c0e8ff', '#2060b8', 94, { bracos: true, pes: true, antena: true, base: true }),
  glitch:      F('adulto', 'Glitch', 'Tecnologia sem cuidado: a imagem tremelica e ele ri.', 'tv', '#a8c8e0', '#38506a', 90, { bracos: true, pes: true, antena: true }),
  velocista:   F('adulto', 'Velocista', 'Corre mais que o vento: cauda aerodinâmica.', 'redonda', '#d8ffd4', '#2a9a2a', 90, { pernas: true, cauda: true, orelhas: true }),
  pulador:     F('adulto', 'Pulador', 'Pula sem olhar: já caiu várias vezes e ri de tudo.', 'redonda', '#b8e8b0', '#3a7a3a', 88, { pernas: true, cauda: true }),
  corujamor:   F('adulto', 'Coruja-Mor', 'Sábia da madrugada: vê tudo no escuro.', 'bola', '#e8dcc8', '#6a4a28', 92, { bracos: true, pes: true, asas: true, oculos: true }),
  morcegao:    F('adulto', 'Morcegão', 'Virou a noite sem dormir direito: asas de morcego.', 'bola', '#8a7a9a', '#3a2a4a', 88, { bracos: true, pes: true, asas: true }),
  barrigudo:   F('adulto', 'Barrigudo Feliz', 'Redondo como uma bola de natal, mas saudável.', 'bola', '#ffe8c0', '#e0902a', 100, { bracos: true, pes: true, base: true }),
  chef:        F('adulto', 'Chef Robô', 'Cozinha parafuso ao molho de óleo. Surpreendentemente bom.', 'bola', '#fff4e0', '#c08a2a', 92, { bracos: true, pes: true, chapeu: 'cartola', base: true }),
  brilhante:   F('adulto', 'Brilhante', 'Limpíssimo: reflete a luz do quarto inteiro.', 'caixa', '#e8ffff', '#20a0a0', 92, { bracos: true, pes: true, base: true, aura: true }),
  espanador:   F('adulto', 'Espanador', 'Limpa tanto que levanta poeira. Bem-intencionado.', 'caixa', '#c8e0e0', '#3a7a7a', 88, { bracos: true, pes: true, antena: true }),
  // ---- mestres (pela vida inteira; 6 novos além de Guardião, Inventor e Maestro)
  cientista:   F('mestre', 'Cientista', 'Tecnologia e leitura: inventa experimentos todo dia.', 'tv', '#d8f0ff', '#2a5ab8', 120, { bracos: true, rodas: true, oculos: true, antena: true }),
  jardineiro:  F('mestre', 'Jardineiro', 'Cuida do jardim do quarto e de todo mundo.', 'bola', '#d8f8d0', '#2a8a3a', 116, { bracos: true, pes: true, helice: true, chapeu: 'cartola', base: true }),
  artista:     F('mestre', 'Artista', 'Cada objeto que ele cria vira uma obra.', 'bola', '#ffdce8', '#c0306a', 116, { bracos: true, pes: true, chapeu: 'boina', fones: true }),
  atleta:      F('mestre', 'Atleta', 'Esporte e muito treino: medalha no peito.', 'caixa', '#e0ffd8', '#2a8a2a', 120, { bracos: true, pernas: true, cauda: true, fones: true }),
  cozinheiro:  F('mestre', 'Cozinheiro-Mestre', 'Faz banquete de bateria para todos.', 'bola', '#fff0d0', '#b87a1a', 122, { bracos: true, pes: true, chapeu: 'cartola', base: true }),
  sonhador:    F('mestre', 'Sonhador', 'Dorme e sonha acordado: capa de estrelas.', 'bola', '#e4dcff', '#5a4ab0', 116, { bracos: true, pes: true, asas: true, capa: true }),
  // ---- lendas (só com 45 dias de cuidado; cada uma exige um jeito diferente de viver)
  lenda_arcoiris: F('lenda', 'Lenda Arco-íris', 'Fez de tudo um pouco: música, livro, jardim, arte, esporte… Todas as cores.', 'redonda', '#ffffff', '#ff8ac8', 140, { bracos: true, pes: true, antena: true, fones: true, aura: true, base: true, coroa: true }),
  lenda_criador:  F('lenda', 'Lenda Criador', 'Brincou com muitos objetos que você desenhou ou importou.', 'redonda', '#fff8e0', '#ffb020', 140, { bracos: true, pes: true, antena: true, aura: true, base: true, helice: true }),
  lenda_noturna:  F('lenda', 'Lenda da Noite', 'Guardiã dos sonhos: brilha quando a luz apaga.', 'bola', '#e8e4ff', '#4a3ab0', 140, { bracos: true, pes: true, asas: true, aura: true, capa: true, coroa: true }),
  lenda_maestra:  F('lenda', 'Lenda Maestra', 'Música e carinho por meses: o quarto inteiro dança com ela.', 'redonda', '#ffeaf4', '#d84aa0', 140, { bracos: true, pes: true, fones: true, aura: true, base: true, coroa: true }),
};

// ---- ramos: para cada estágio, como escolher a forma seguinte. Tudo a partir do estado x (c = contadores do estágio, vida = da vida toda,
// gostoE = interesses neste estágio, gosto = interesses da vida toda, criados = objetos criados pelo doug).
const g = (x, k) => (x.gostoE && x.gostoE[k]) || 0;
const gv = (x, k) => (x.gosto && x.gosto[k]) || 0;
export const ORIGEM_BEBE = { faisca: ['pipoquinha', 'rabisco'], brasa: ['fagulha', 'carvaozinho'], luar: ['estrelinha', 'nevoeiro'], pluma: ['algodao', 'penugem'] };
const JOVEM_NOVO = { violinha: ['musica', 'cantarolo', 'zumbidor'], ledor: ['livro', 'sabichao', 'distraido'], brotinho: ['jardim', 'girassolzao', 'trepadeira'], pincel: ['arte', 'pintor', 'rabiscador'],
  pixel: ['tecno', 'androide', 'glitch'], saltitao: ['esporte', 'velocista', 'pulador'], corujinha: ['sono', 'corujamor', 'morcegao'], gulosinho: ['comida', 'barrigudo', 'chef'], faxineiro: ['limpeza', 'brilhante', 'espanador'] };

export function bebeInicial(hora, carinhosNoOvo) { return carinhosNoOvo >= 6 ? 'pluma' : (hora >= 20 || hora < 5) ? 'luar' : hora >= 13 ? 'brasa' : 'faisca'; }

export function proximaPorTabela(x) {
  const c = x.c, v = x.vida;
  if (x.estagio === 'bebe') { const par = ORIGEM_BEBE[x.forma] || ORIGEM_BEBE.faisca; return c.erros <= 2 ? par[0] : par[1]; }
  if (x.estagio === 'crianca') {
    const pontos = { bolota: c.carinhos * 1.0, parafuso: c.treinos * 2.2 + c.vitorias * 3, pirilampo: c.conversas * 1.4 + c.palavras * 0.6 };
    for (const [f, [k]] of Object.entries(JOVEM_NOVO)) pontos[f] = g(x, k) * 2.0 + (k === 'comida' ? Math.max(0, (x.n ? x.n.peso : 0) - 50) * 0.2 : 0);
    return Object.entries(pontos).sort((a, b) => b[1] - a[1])[0][0];
  }
  if (x.estagio === 'jovem') {
    if (JOVEM_NOVO[x.forma]) { const [, bom, ruim] = JOVEM_NOVO[x.forma]; return c.erros <= 3 ? bom : ruim; }
    return undefined;     // jovens antigos: regra original em xodo.js
  }
  if (x.estagio === 'adulto') {
    const p = { guardiao: v.treinos * 1.5 + v.vitorias * 4, inventor: v.conversas * 1.2, maestro: v.carinhos * 1.0,
      cientista: (gv(x, 'tecno') + gv(x, 'livro')) * 2.5, jardineiro: gv(x, 'jardim') * 3, artista: gv(x, 'arte') * 3 + (x.criados || 0) * 4,
      atleta: gv(x, 'esporte') * 3 + v.treinos * 0.8, cozinheiro: gv(x, 'comida') * 3, sonhador: gv(x, 'sono') * 3 + gv(x, 'musica') * 0.5 };
    return Object.entries(p).sort((a, b) => b[1] - a[1])[0][0];
  }
  if (x.estagio === 'mestre') {
    if (!(v.erros <= 10 && v.diasCuidados >= 45)) return null;
    const todos = INTERESSES.filter(k => gv(x, k) >= 20).length;
    if (todos >= 8) return 'lenda_arcoiris';
    if ((x.criados || 0) >= 5) return 'lenda_criador';
    if (gv(x, 'sono') >= 60) return 'lenda_noturna';
    if (gv(x, 'musica') >= 60 && v.carinhos >= 200) return 'lenda_maestra';
    return 'lendario';
  }
  return undefined;
}
