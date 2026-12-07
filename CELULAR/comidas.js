// comidas.js — cardápio GRANDE do XODÓ (01/12/2026, pedido do doug: "mete todo tipo de comida aí... nomezinhos de robô para a versão de robô").
// Comidas de verdade (frutas, verduras, carnes, peixes, massas, lanches, pratos brasileiros e do mundo, doces, bebidas, petiscos…), sem inventar bicho novo.
// Cada comida tem o nome real e um NOME DE ROBÔ (versão do Xodó). O efeito vem da categoria + etiquetas (doce, gordo, picante, energético…).
// Lógica pura, sem tela. Os 8 itens do primeiro cardápio (bateria, torta, cogumelo…) continuam existindo com os mesmos ids (objetos.js).

export const CATEGORIAS = {
  frutas:      { nome: 'Frutas',                   emoji: '🍎', interesse: 'jardim',  base: { energia: 8, saude: 4, alegria: 3 } },
  verduras:    { nome: 'Verduras e legumes',       emoji: '🥦', interesse: 'jardim',  base: { energia: 6, saude: 6, disciplina: 2 } },
  carnes:      { nome: 'Carnes',                   emoji: '🥩', interesse: 'esporte', base: { energia: 18, alegria: 4 }, peso: 2 },
  peixes:      { nome: 'Peixes e frutos do mar',   emoji: '🐟', interesse: 'esporte', base: { energia: 14, saude: 5, alegria: 3 }, peso: 1 },
  massas:      { nome: 'Massas e pães',            emoji: '🍝', interesse: 'comida',  base: { energia: 20, alegria: 5 }, peso: 3 },
  lanches:     { nome: 'Lanches',                  emoji: '🍔', interesse: 'tecno',   base: { energia: 14, alegria: 9, higiene: -3 }, peso: 3 },
  brasileiros: { nome: 'Pratos brasileiros',       emoji: '🍛', interesse: 'comida',  base: { energia: 22, alegria: 7 }, peso: 3 },
  mundo:       { nome: 'Pratos do mundo',          emoji: '🍣', interesse: 'arte',    base: { energia: 14, alegria: 9, saude: 2 }, peso: 2 },
  doces:       { nome: 'Doces e sobremesas',       emoji: '🍰', interesse: 'arte',    base: { energia: 6, alegria: 16 }, peso: 3 },
  laticinios:  { nome: 'Laticínios e ovos',        emoji: '🧀', interesse: 'sono',    base: { energia: 8, saude: 4, alegria: 2 } },
  bebidas:     { nome: 'Bebidas',                  emoji: '🥤', interesse: 'musica',  base: { energia: 5, alegria: 5 } },
  petiscos:    { nome: 'Petiscos',                 emoji: '🍿', interesse: 'tecno',   base: { energia: 7, alegria: 7, higiene: -2 }, peso: 2 },
  cafe:        { nome: 'Café da manhã',            emoji: '🥞', interesse: 'livro',   base: { energia: 12, alegria: 3, saude: 3, disciplina: 3 } },
  sopas:       { nome: 'Sopas e caldos',           emoji: '🍲', interesse: 'sono',    base: { energia: 10, saude: 5, alegria: 2 } },
};

// etiquetas → ajustes (somam ao efeito base)
const TAG = {
  doce: { alegria: 4, energia: 3 }, gordo: { energia: 6, saude: -2, peso: 2 }, leve: { peso: -1, saude: 1 }, picante: { alegria: 2, saude: -1 },
  gelado: { alegria: 3 }, quente: { alegria: 1 }, forte: { energia: 8 }, amargo: { disciplina: 2, alegria: -2 }, saudavel: { saude: 4 },
  energetico: { energia: 12, saude: -2, disciplina: -2 }, proteina: { energia: 4, disciplina: 1 }, festa: { alegria: 5, higiene: -1 },
};

// "Nome" ou "Nome:etiqueta,etiqueta"
const LISTAS = {
  frutas: ['Maçã:saudavel', 'Banana', 'Laranja', 'Uva', 'Melancia:gelado', 'Morango:doce', 'Abacaxi', 'Manga:doce', 'Mamão:saudavel', 'Pera', 'Pêssego', 'Cereja:doce', 'Limão:amargo', 'Tangerina', 'Kiwi', 'Coco', 'Abacate:gordo,saudavel',
    'Goiaba', 'Maracujá', 'Acerola:saudavel', 'Caju', 'Jabuticaba', 'Açaí:energetico', 'Amora', 'Framboesa', 'Mirtilo:saudavel', 'Figo:doce', 'Ameixa', 'Melão:gelado', 'Caqui:doce', 'Romã', 'Pitaya'],
  verduras: ['Alface:leve', 'Tomate', 'Cenoura:saudavel', 'Brócolis:saudavel', 'Couve:saudavel', 'Espinafre:saudavel,forte', 'Pepino:leve', 'Abobrinha', 'Beterraba', 'Batata:forte', 'Batata-doce:forte,doce', 'Mandioca:forte', 'Milho:doce',
    'Ervilha', 'Vagem', 'Cebola:amargo', 'Alho:amargo', 'Pimentão', 'Berinjela', 'Abóbora', 'Repolho', 'Rúcula:amargo', 'Couve-flor', 'Cogumelo', 'Rabanete:amargo', 'Chuchu:leve'],
  carnes: ['Bife', 'Frango assado', 'Hambúrguer caseiro', 'Linguiça:gordo', 'Bacon:gordo', 'Costela:gordo,forte', 'Picanha:gordo,forte', 'Peito de peru:leve,proteina', 'Presunto', 'Salsicha', 'Carne moída', 'Churrasquinho:festa',
    'Frango frito:gordo', 'Almôndega', 'Peru de Natal:festa', 'Carne de sol:forte', 'Bisteca', 'Filé mignon:proteina', 'Kafta:picante', 'Espetinho:festa', 'Pernil:gordo', 'Costelinha:gordo'],
  peixes: ['Salmão:saudavel', 'Atum:proteina', 'Sardinha', 'Tilápia:leve', 'Camarão', 'Lula', 'Polvo', 'Caranguejo', 'Lagosta:festa', 'Ostra', 'Bacalhau', 'Peixe frito:gordo', 'Ceviche:leve,picante', 'Moqueca de peixe:quente'],
  massas: ['Espaguete', 'Macarrão ao sugo', 'Lasanha:forte,quente', 'Ravióli', 'Nhoque', 'Pão francês', 'Pão de forma', 'Pão de queijo:quente', 'Baguete', 'Croissant:gordo', 'Torrada:leve', 'Panqueca', 'Waffle:doce', 'Pizza de mussarela:gordo,quente',
    'Pizza de calabresa:gordo,picante', 'Pizza portuguesa', 'Calzone', 'Esfiha', 'Tapioca:leve', 'Cuscuz', 'Macarrão instantâneo:picante', 'Pão de alho:gordo'],
  lanches: ['Cheeseburger:gordo', 'X-tudo:gordo,forte', 'Cachorro-quente', 'Batata frita:gordo', 'Nuggets', 'Pastel:gordo,quente', 'Coxinha:gordo', 'Empada', 'Pão com ovo', 'Misto-quente:quente', 'Sanduíche natural:leve,saudavel', 'Wrap',
    'Burrito:picante', 'Taco:picante', 'Nachos:picante', 'Kebab:forte', 'Hot pocket:quente', 'Esfirra aberta'],
  brasileiros: ['Arroz com feijão:forte', 'Feijoada:forte,gordo', 'Strogonoff', 'Moqueca capixaba:quente', 'Baião de dois:forte', 'Acarajé:picante', 'Vatapá:picante', 'Tutu de feijão', 'Virado à paulista:forte', 'Escondidinho:quente', 'Galinhada:quente',
    'Farofa', 'Vaca atolada:forte', 'Carne de panela:quente', 'Frango com quiabo', 'Bobó de camarão', 'Pirão', 'Tacacá:quente', 'Pamonha:doce', 'Cuscuz paulista', 'Feijão tropeiro:forte', 'Paçoca de carne', 'Churrasco gaúcho:festa,forte', 'Arroz carreteiro:forte',
    'Cozido', 'Picadinho'],
  mundo: ['Sushi:leve', 'Sashimi:leve,proteina', 'Temaki', 'Lámen:quente,picante', 'Yakisoba', 'Tempurá:gordo', 'Gyoza', 'Curry:picante,quente', 'Pad thai', 'Pho:quente', 'Kimchi:picante', 'Bibimbap', 'Paella:festa', 'Tapas', 'Gazpacho:gelado', 'Tortilla espanhola',
    'Croquetas:gordo', 'Ratatouille:saudavel', 'Quiche', 'Fondue:festa,gordo', 'Risoto:quente', 'Falafel', 'Homus:saudavel', 'Shawarma:forte', 'Tagine', 'Cuscuz marroquino', 'Moussaka', 'Gyros', 'Pierogi', 'Borscht:quente', 'Goulash:picante,quente',
    'Fish and chips:gordo', 'Poutine:gordo', 'Pretzel', 'Chili con carne:picante', 'Enchilada:picante', 'Guacamole:saudavel'],
  doces: ['Brigadeiro:doce', 'Beijinho:doce', 'Pudim:doce', 'Mousse de chocolate:doce', 'Bolo de cenoura:doce', 'Bolo de chocolate:doce', 'Bolo de fubá', 'Torta de limão', 'Torta de morango:doce', 'Sorvete:gelado', 'Picolé:gelado', 'Milkshake:gelado',
    'Chocolate:doce', 'Bombom:doce', 'Pé de moleque', 'Cocada', 'Paçoca', 'Goiabada', 'Doce de leite:doce', 'Quindim', 'Churros:festa', 'Donut', 'Cupcake', 'Brownie:doce', 'Cookie', 'Macaron', 'Algodão-doce:festa', 'Pipoca doce', 'Maçã do amor:festa',
    'Gelatina:leve', 'Sorvete de casquinha:gelado', 'Açaí na tigela:gelado,energetico', 'Tiramisu', 'Cheesecake', 'Torta de maçã'],
  laticinios: ['Queijo', 'Iogurte:leve', 'Leite:saudavel', 'Manteiga:gordo', 'Requeijão', 'Ovo cozido:proteina', 'Ovo frito', 'Omelete', 'Ovo de codorna', 'Queijo coalho:quente'],
  bebidas: ['Água:saudavel', 'Água de coco:gelado,saudavel', 'Suco de laranja', 'Suco de uva', 'Limonada:gelado', 'Refrigerante:doce,gelado', 'Guaraná', 'Chá gelado:gelado', 'Chá de camomila:leve', 'Café:amargo,energetico', 'Cappuccino:quente', 'Chocolate quente:quente,doce',
    'Vitamina de banana', 'Smoothie:saudavel', 'Isotônico:energetico', 'Energético:energetico', 'Achocolatado', 'Caldo de cana:doce,gelado', 'Mate:amargo', 'Chimarrão:amargo,quente', 'Suco verde:saudavel,amargo', 'Água com gás', 'Kombucha',
    'Sidra sem álcool:festa', 'Ponche:festa', 'Chá de hortelã', 'Café com leite', 'Suco de maracujá', 'Suco de abacaxi', 'Água saborizada', 'Iogurte líquido', 'Quentão sem álcool:quente,festa'],
  petiscos: ['Pipoca', 'Amendoim', 'Castanha', 'Batata chips:gordo', 'Biscoito', 'Bolacha recheada:doce', 'Barra de cereal:saudavel', 'Mix de nuts:saudavel', 'Torresmo:gordo', 'Azeitona', 'Sementes de girassol', 'Salgadinho', 'Tortilla chips', 'Queijo em cubos'],
  cafe: ['Cereal com leite', 'Granola:saudavel', 'Aveia:saudavel', 'Pão com manteiga', 'Tapioca com queijo', 'Panqueca de banana', 'Mingau:quente', 'Crepioca', 'Torrada com abacate:saudavel'],
  sopas: ['Canja:quente,saudavel', 'Caldo verde', 'Sopa de legumes:saudavel', 'Sopa de cebola', 'Caldo de feijão:forte', 'Creme de abóbora', 'Sopa de ervilha', 'Minestrone:saudavel'],
};

// nomes de robô (neutros em gênero) escolhidos de forma fixa pelo nome
const ROBO = ['{n} em bits', '{n} turbo', '{n} 2.0', '{n} de circuito', '{n} nano', '{n}-bot', '{n} versão robô', '{n} em pixels', '{n} com toque de óleo', '{n} byte-size', '{n} carga total', '{n} modo eco'];
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

function montar() {
  const out = [], vistos = new Set();
  for (const [cat, lista] of Object.entries(LISTAS)) {
    const C = CATEGORIAS[cat];
    for (const item of lista) {
      const [nome, tags = ''] = item.split(':'), id = slug(nome);
      if (vistos.has(id)) continue; vistos.add(id);
      const efeito = { ...C.base }; let peso = C.peso || 0;
      for (const t of tags.split(',').filter(Boolean)) { const m = TAG[t]; if (!m) continue; for (const [k, v] of Object.entries(m)) { if (k === 'peso') peso += v; else efeito[k] = (efeito[k] || 0) + v; } }
      for (const k of Object.keys(efeito)) { efeito[k] = Math.round(efeito[k]); if (!efeito[k]) delete efeito[k]; }
      if (!efeito.energia && !efeito.alegria && !efeito.saude) efeito.energia = 4;
      out.push({ id, nome, nomeRobo: ROBO[hash(nome) % ROBO.length].replace('{n}', nome), categoria: cat, emoji: C.emoji, efeito, interesse: C.interesse, peso: peso || undefined, etiquetas: tags ? tags.split(',') : [] });
    }
  }
  return out;
}
export const COMIDAS_GRANDE = montar();
export function porCategoria(cat) { return COMIDAS_GRANDE.filter(c => c.categoria === cat); }
export function buscar(texto) { const t = String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return t ? COMIDAS_GRANDE.filter(c => slug(c.nome).includes(slug(t)) || slug(c.nomeRobo).includes(slug(t))) : COMIDAS_GRANDE; }
