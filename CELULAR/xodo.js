// xodo.js — regras do XODÓ (bichinho virtual robô que evolui). Lógica pura, sem tela: roda no programa e nos testes (node).
// Escrito pelo Claude em 16/11/2026 a pedido do doug. Base estudada: Tamagotchi (fome, alegria, disciplina, erros de cuidado,
// estágios) e V-Pet Digimon (evolução por erros de cuidado, treinos e batalhas; contadores zeram a cada evolução).
// A vida do Xodó é persistente, mas não invulnerável: impactos podem destruir o corpo.
// Quando morre, volta a ovo sem memória, vocabulário, formas ou aprendizado daquela vida.
// quando você volta. Enquanto você está fora, as necessidades caem bem mais devagar (modo soneca).

import { FORMAS_EXTRA, proximaPorTabela, bebeInicial, INTERESSES } from './evolucoes.js';
import { limparRoupas } from './roupas.js';
import { estiloValido } from './corpos.js';
import { limparMundo } from './mundo.js';
import { novoHabitat, validarHabitat } from './habitat.js';
export { INTERESSES };
export const ESTAGIOS = ['ovo', 'bebe', 'crianca', 'jovem', 'adulto', 'mestre', 'lenda'];
export const NOME_ESTAGIO = { ovo: 'Ovo-cápsula', bebe: 'Bebê', crianca: 'Criança', jovem: 'Jovem', adulto: 'Adulto', mestre: 'Mestre', lenda: 'Lenda' };
// tempo mínimo de vida ATIVA (minutos com o programa aberto) em cada estágio antes de poder evoluir
export const DURACAO_MIN = { ovo: 2, bebe: 60, crianca: 24 * 60, jovem: 3 * 24 * 60, adulto: 7 * 24 * 60, mestre: 21 * 24 * 60, lenda: Infinity };

// formas (todas originais): nome, estágio, descrição e o "corpo" (parâmetros do 3D)
export const FORMAS = {
  capsula:    { estagio: 'ovo', nome: 'Ovo-cápsula', desc: 'Uma cápsula que pisca. Tem alguém aí dentro…', corpo: { tipo: 'ovo', cor: '#f4f1ff', cor2: '#7c5cff', tam: 46 } },
  faisca:     { estagio: 'bebe', nome: 'Faísca', desc: 'Bolinha com tela e antena. Só fala "bip" e "mã".', corpo: { tipo: 'bola', cor: '#ffd36b', cor2: '#ff8a3d', tam: 40, antena: true, rosto: 'xodo' } },
  pipoquinha: { estagio: 'crianca', nome: 'Pipoquinha', desc: 'Bem cuidado: saltitante, adora carinho.', corpo: { tipo: 'bola', cor: '#fff3c4', cor2: '#ffb020', tam: 54, pes: true, orelhas: true, rosto: 'xodo' } },
  rabisco:    { estagio: 'crianca', nome: 'Rabisco', desc: 'Cresceu meio largado: bagunceiro, mas gente boa.', corpo: { tipo: 'caixa', cor: '#b9c2cc', cor2: '#5a6878', tam: 54, pes: true, antena: true, rosto: 'xodo' } },
  bolota:     { estagio: 'jovem', nome: 'Bolota', desc: 'Muito carinho: fofo, redondo, abraça tudo.', corpo: { tipo: 'bola', cor: '#ffc2d8', cor2: '#ff5ca8', tam: 70, bracos: true, pes: true, orelhas: true, rosto: 'xodo' } },
  parafuso:   { estagio: 'jovem', nome: 'Parafuso', desc: 'Muito treino: atlético, pernas fortes.', corpo: { tipo: 'caixa', cor: '#9fd0ff', cor2: '#2f6fd8', tam: 70, bracos: true, pernas: true, rosto: 'emo' } },
  pirilampo:  { estagio: 'jovem', nome: 'Pirilampo', desc: 'Muita conversa: curioso, antenas de luz.', corpo: { tipo: 'redonda', cor: '#c8ffd9', cor2: '#2fbf6a', tam: 70, antena: true, bracos: true, pes: true, rosto: 'eilik' } },
  xodozao:    { estagio: 'adulto', nome: 'Xodózão', desc: 'O abraço em forma de robô. Cuida de você de volta.', corpo: { tipo: 'bola', cor: '#ffd1e3', cor2: '#ff5ca8', tam: 92, bracos: true, pes: true, orelhas: true, base: true, rosto: 'xodo' } },
  ranzinza:   { estagio: 'adulto', nome: 'Ranzinza', desc: 'Ficou meio emburrado de tanto erro de cuidado. Mas no fundo é carente.', corpo: { tipo: 'caixa', cor: '#8a8f99', cor2: '#d8343e', tam: 88, bracos: true, pes: true, rosto: 'emo' } },
  trator:     { estagio: 'adulto', nome: 'Trator', desc: 'Forte demais: anda de esteira e empurra tudo.', corpo: { tipo: 'caixa', cor: '#f2d33a', cor2: '#3a3d43', tam: 96, bracos: true, esteira: true, rosto: 'emo' } },
  corisco:    { estagio: 'adulto', nome: 'Corisco', desc: 'Veloz: rodas e treino de corrida.', corpo: { tipo: 'redonda', cor: '#7fe0ff', cor2: '#2f6fd8', tam: 88, rodas: true, orelhas: true, rosto: 'loona' } },
  professor:  { estagio: 'adulto', nome: 'Professor Tela', desc: 'Sabe muita palavra: cabeça de tela grande.', corpo: { tipo: 'tv', cor: '#62d2bd', cor2: '#2f8f7e', tam: 96, bracos: true, pes: true, rosto: 'bmo' } },
  vagalume:   { estagio: 'adulto', nome: 'Vagalume', desc: 'Curioso e sonhador: antenas que brilham à noite.', corpo: { tipo: 'redonda', cor: '#fff4a8', cor2: '#ffb020', tam: 88, antena: true, bracos: true, base: true, rosto: 'eilik' } },
  guardiao:   { estagio: 'mestre', nome: 'Guardião', desc: 'Protege a casa. Nasceu de muito treino e batalhas vencidas.', corpo: { tipo: 'caixa', cor: '#c9a24a', cor2: '#3a2a10', tam: 120, bracos: true, pernas: true, fones: true, rosto: 'emo' } },
  inventor:   { estagio: 'mestre', nome: 'Inventor', desc: 'Conversou tanto que inventa palavras e histórias.', corpo: { tipo: 'tv', cor: '#a98cff', cor2: '#4b3fb0', tam: 120, bracos: true, rodas: true, antena: true, rosto: 'bmo' } },
  maestro:    { estagio: 'mestre', nome: 'Maestro', desc: 'Puro carinho e música: dança e canta com você.', corpo: { tipo: 'bola', cor: '#ffe0f0', cor2: '#d84aa0', tam: 116, bracos: true, pes: true, fones: true, base: true, rosto: 'xodo' } },
  lendario:   { estagio: 'lenda', nome: 'Xodó Lendário', desc: 'Só aparece depois de muito tempo junto, com pouquíssimo erro. Brilha.', corpo: { tipo: 'redonda', cor: '#ffffff', cor2: '#ffd36b', tam: 140, bracos: true, pes: true, antena: true, fones: true, aura: true, base: true, rosto: 'xodo' } },
};

Object.assign(FORMAS, FORMAS_EXTRA);      // 01/12: +46 formas (evolucoes.js)

const zerosGosto = () => Object.fromEntries(INTERESSES.map(k => [k, 0]));
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));

import { SALDO_INICIAL } from './regras_jogo.js';
import { normalizarAmbiente } from './ambiente_v6.js';
import { estadoMuseu } from './museu_v6.js';
import { estadoMundos } from './mundo_regras_v6.js';
import { estadoOficina } from './manutencao_v6.js';
import { estadoAprendizado } from './aprendizado_v6.js';
import { estadoSensores } from './sensores_v6.js';
import { estadoFluxos } from './fluxo_visita_v6.js';
import { estadoCriaturas } from './criaturas_v6.js';
import { estadoProximidade } from './proximidade_v6.js';
export function novoXodo(nome = 'Xodó', agora = Date.now()) {
  return {
    versao: 1, nome: String(nome).slice(0, 24) || 'Xodó', forma: 'capsula', estagio: 'ovo', nascimento: agora, ultimoTick: agora,
    minutosVida: 0, minutosEstagio: 0, geracao: 1, heranca: null,
    n: { energia: 35, alegria: 70, higiene: 90, sono: 90, saude: 100, disciplina: 20, peso: 10 },
    c: { erros: 0, treinos: 0, batalhas: 0, vitorias: 0, conversas: 0, carinhos: 0, palavras: 0, brincadeiras: 0 },     // zeram a cada evolução
    vida: { erros: 0, treinos: 0, vitorias: 0, conversas: 0, carinhos: 0, diasCuidados: 0 },                             // nunca zeram
    alerta: null, alertaDesde: 0, manha: false, doente: false, dormindo: false, luzApagada: false, hibernando: false, cocos: 0,
    descobertas: ['capsula'], diario: [], vocabulario: ['bip', 'mã'], ultimoDiaCuidado: null,
    gosto: zerosGosto(), gostoE: zerosGosto(), criados: 0, comidas: {}, objetosUsados: {},
    atrib: { forca: 10, agil: 10, vida: 10 }, objetivo: ['forte', 'rapido', 'saudavel', 'curtir'][Math.floor(Math.random() * 4)], treinoFav: ['boxe', 'corrida', 'banho'][Math.floor(Math.random() * 3)],
    guardaRoupa: [], vestido: {}, mundo: null, habitat: novoHabitat(),
    evolucoesAnteriores: [], conhecimentoMantido: true,
    economia: { moedas: SALDO_INICIAL, trabalhos: 0, qualidade: 0 },      // 07/12: saldo inicial 150 (decisão do doug)
    inventarioComida: { bateria: 1 },
    inventarioRemedios: { kit: 0 },
    inicio: { passo: 0, alimentou: false, acariciou: false },
    livros: { inventario: [], lidos: [], conhecimento: {} },
    competencias: { inteligencia: 0, curiosidade: 5, criatividade: 0, autonomia: 0, vinculo: 1, lubrificacao: 100, temperatura: 40, integridade: 100 },
  };
}

// taxa de queda (pontos por minuto) — devagar de propósito (vida longa)
const QUEDA = { energia: 1 / 14, alegria: 1 / 16, higiene: 1 / 30, sono: 1 / 40 };

export function registrar(x, texto, agora = Date.now()) {
  x.diario.push({ t: agora, texto: String(texto).slice(0, 200) });
  if (x.diario.length > 400) x.diario.splice(0, x.diario.length - 400);
}

// avança o tempo. minutos = tempo real passado; ausente = o programa estava fechado (modo soneca)
export function passarTempo(x, minutos, { ausente = false, agora = Date.now(), hora = new Date(agora).getHours() } = {}) {
  minutos = lim(minutos, 0, 60 * 24 * 365); x.horaAtual = hora;       // a hora do dia manda no bebê que nasce (e deixa a simulação testar os 4)
  if (x.estagio === 'ovo') { x.minutosVida += ausente ? 0 : minutos; x.minutosEstagio += ausente ? 0 : minutos; return []; }
  const eventos = [];
  // fora: cai bem mais devagar (2 h a 50%, até 1 dia a 20%, depois 5%) -> aguenta ~2 semanas fora antes de hibernar
  const fator = !ausente || minutos <= 0 ? 1 : (Math.min(minutos, 120) * 0.5 + Math.max(0, Math.min(minutos, 1440) - 120) * 0.2 + Math.max(0, minutos - 1440) * 0.05) / minutos;
  const passos = Math.min(Math.ceil(minutos), 24 * 60);               // simula em passos de até 1 min (no máximo 1 dia de detalhe)
  const dm = minutos / passos;
  for (let i = 0; i < passos; i++) {
    const noite = (hora >= 22 || hora < 7);
    if (x.dormindo) {
      x.n.sono = lim(x.n.sono + dm * (x.luzApagada ? 1.2 : 0.4));
      x.n.energia = lim(x.n.energia - QUEDA.energia * dm * 0.3 * fator);
      if (x.n.sono >= 100 && !noite) { x.dormindo = false; eventos.push('acordou'); }
    } else {
      for (const [k, q] of Object.entries(QUEDA)) x.n[k] = lim(x.n[k] - q * dm * fator * (k === 'energia' && x.estagio === 'bebe' ? 1.4 : 1));
      if (x.n.sono < 15 || (noite && x.n.sono < 60 && x.luzApagada)) { x.dormindo = true; eventos.push('dormiu'); }
    }
    if (x.cocos < 4 && !x.dormindo && Math.random() < dm / 180) { x.cocos++; x.n.higiene = lim(x.n.higiene - 8); eventos.push('sujeira'); }
    if (!x.doente && (x.n.higiene < 15 || x.cocos >= 3) && Math.random() < dm / 60) { x.doente = true; eventos.push('doente'); }
    if (x.doente) x.n.saude = lim(x.n.saude - dm * 0.05 * fator); else x.n.saude = lim(x.n.saude + dm * 0.02);
    if (!ausente && !x.manha && !x.dormindo && Math.random() < dm / 240 && x.n.alegria > 40) { x.manha = true; eventos.push('manha'); }
  }
  // alerta: necessidade urgente; vira ERRO DE CUIDADO se ficar 30 min sem atenção (Tamagotchi usa 15; aqui é mais gentil)
  const urg = x.n.energia < 10 ? 'fome' : x.n.alegria < 10 ? 'tristeza' : (x.n.sono < 10 && !x.luzApagada && x.dormindo) ? 'luz' : x.doente ? 'doente' : null;
  if (urg) {
    if (!x.alerta) { x.alerta = urg; x.alertaDesde = x.minutosVida; }
    else if (x.minutosVida + minutos - x.alertaDesde >= 30 && !ausente) { x.c.erros++; x.vida.erros++; x.alertaDesde = x.minutosVida + minutos; eventos.push('erro_cuidado'); }
  } else x.alerta = null;
  // Falta de cuidado provoca hibernação; morte só acontece por dano físico fatal.
  if (!x.hibernando && x.n.energia <= 3 && x.n.alegria <= 3) { x.hibernando = true; eventos.push('hibernou'); }
  if (!ausente) { x.minutosVida += minutos; x.minutosEstagio += minutos; }
  x.ultimoTick = agora;
  return eventos;
}

// ---------------------------------------------------------------- cuidados (retornam {ok, texto, emocao, evento})
const R = (ok, texto, emocao = 'feliz', evento = null) => ({ ok, texto, emocao, evento });
export const CUIDADOS = {
  refeicao(x) { if (x.dormindo) return R(false, 'Zzz… ele está dormindo.', 'sono'); if (x.n.energia >= 98) return R(false, 'Tô cheio! Não cabe mais nada.', 'nojo');
    x.n.energia = lim(x.n.energia + 30); x.n.peso = lim(x.n.peso + 1, 1, 99); x.hibernando = false; return R(true, 'Nhac! Bateria cheinha!', 'feliz', 'comida'); },
  lanche(x) { if (x.dormindo) return R(false, 'Zzz…', 'sono'); x.n.alegria = lim(x.n.alegria + 18); x.n.energia = lim(x.n.energia + 5); x.n.peso = lim(x.n.peso + 3, 1, 99);
    if (x.n.peso > 60) { x.n.saude = lim(x.n.saude - 4); return R(true, 'Parafuso doce! Mas… tô ficando pesadinho.', 'envergonhado', 'comida'); } return R(true, 'Parafuso doce! Delícia!', 'muito_feliz', 'comida'); },
  oleo(x) { x.n.saude = lim(x.n.saude + 10); x.n.energia = lim(x.n.energia + 8); return R(true, 'Óleo novinho, juntas lisinhas!', 'feliz', 'comida'); },
  limpar(x) { const tinha = x.cocos; x.cocos = 0; x.n.higiene = 100; return R(true, tinha ? 'Limpinho! Valeu!' : 'Já estava limpo, mas obrigado!', 'feliz'); },
  luz(x) { x.luzApagada = !x.luzApagada; if (x.luzApagada && x.n.sono < 70) x.dormindo = true; if (!x.luzApagada && x.dormindo && x.n.sono > 80) x.dormindo = false;
    return R(true, x.luzApagada ? 'Luz apagada. Boa noite…' : 'Luz acesa!', x.luzApagada ? 'sono' : 'surpreso'); },
  remedio(x) { if (!x.doente) return R(false, 'Eca! Não tô doente!', 'nojo'); x.doente = false; x.n.saude = lim(x.n.saude + 30); return R(true, 'Ufa, sarei! Obrigado!', 'feliz', 'remedio'); },
  carinho(x) { x.n.alegria = lim(x.n.alegria + 8); x.c.carinhos++; x.vida.carinhos++; x.hibernando = false; if (x.dormindo) return R(true, 'Hmm… (sorri dormindo)', 'dormindo'); return R(true, null, 'apaixonado', 'carinho_cabeca'); },
  bronca(x) { if (x.manha) { x.manha = false; x.n.disciplina = lim(x.n.disciplina + 25); return R(true, 'Tá bom, tá bom… desculpa a manha.', 'envergonhado'); }
    x.n.alegria = lim(x.n.alegria - 15); return R(false, 'Ué, por que a bronca? Eu não fiz nada!', 'triste', 'xingamento'); },
  atender(x) { if (!x.manha) return R(false, 'Ele não estava chamando.', 'neutro'); x.manha = false; x.n.disciplina = lim(x.n.disciplina - 10); return R(true, 'Hehe, consegui sua atenção!', 'rindo'); },
  acordar(x) { if (!x.dormindo) return R(false, 'Ele já está acordado.', 'neutro'); x.dormindo = false; x.n.alegria = lim(x.n.alegria - 10); return R(true, 'Hã?! Tava sonhando com parafusos…', 'sono'); },
};

export function treinar(x, acerto) {   // acerto: 0..1 (minijogo de força/tempo)
  if (x.dormindo) return R(false, 'Dormindo não dá pra treinar.', 'sono');
  if (x.n.energia < 10) return R(false, 'Tô sem bateria pra treinar…', 'triste');
  x.c.treinos++; x.vida.treinos++; x.n.energia = lim(x.n.energia - 6); x.n.peso = lim(x.n.peso - 2, 1, 99);
  if (acerto > 0.6) { x.n.disciplina = lim(x.n.disciplina + 5); return R(true, 'Treino perfeito! Tô ficando forte!', 'determinado', 'vitoria'); }
  return R(true, 'Treinei, mas dá pra melhorar.', 'determinado');
}
export function brincar(x, ganhou) {
  if (x.dormindo) return R(false, 'Shhh, dormindo.', 'sono');
  x.c.brincadeiras++; x.n.alegria = lim(x.n.alegria + (ganhou ? 22 : 12)); x.n.energia = lim(x.n.energia - 4); x.n.peso = lim(x.n.peso - 1, 1, 99);
  return R(true, ganhou ? 'Ganhamos! Mais uma!' : 'Foi divertido mesmo assim!', ganhou ? 'muito_feliz' : 'feliz', ganhou ? 'vitoria' : 'brincar');
}
// batalha contra um Xodó rival simulado (força = treinos, disciplina e saúde)
export function batalhar(x, aleatorio = Math.random) {
  if (x.estagio === 'ovo' || x.estagio === 'bebe') return R(false, 'Ainda sou pequeno demais pra batalhar!', 'medo');
  if (x.n.energia < 15) return R(false, 'Sem energia pra batalha.', 'triste');
  const forca = 30 + x.c.treinos * 4 + x.vida.treinos * 0.5 + x.n.disciplina * 0.3 + x.n.saude * 0.2 - Math.max(0, x.n.peso - 50) * 0.5;
  const rival = 40 + ESTAGIOS.indexOf(x.estagio) * 12 + aleatorio() * 30;
  const venceu = forca + aleatorio() * 25 > rival;
  x.c.batalhas++; x.n.energia = lim(x.n.energia - 12);
  if (venceu) { x.c.vitorias++; x.vida.vitorias++; x.n.alegria = lim(x.n.alegria + 10); return R(true, 'Venci a batalha! Quem é o bichão agora?', 'orgulhoso', 'vitoria'); }
  x.n.alegria = lim(x.n.alegria - 5); return R(true, 'Perdi… preciso treinar mais.', 'triste', 'derrota');
}

// palavras: o que ele consegue falar cresce com o estágio e com o que você ensina
export function aprenderPalavras(x, texto) {
  const novas = String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z]{3,16}/g) || [];
  let n = 0;
  for (const p of novas) if (!x.vocabulario.includes(p) && x.vocabulario.length < 3000) { x.vocabulario.push(p); n++; }
  x.c.conversas++; x.vida.conversas++; x.c.palavras += n; x.n.alegria = lim(x.n.alegria + 3);
  return n;
}
export function falaDoEstagio(x, respostaCompleta, aleatorio = Math.random) {
  const vocab = x.vocabulario.filter(p => p.length > 2);
  const pega = () => vocab[Math.floor(aleatorio() * vocab.length)] || 'bip';
  if (x.estagio === 'ovo') return '…(a cápsula pisca)…';
  if (x.estagio === 'bebe') return ['bip!', 'mã!', 'bip bip?', 'mãã…', `${pega()}?`][Math.floor(aleatorio() * 5)];
  if (x.estagio === 'crianca') return `${pega()}! ${pega()}! ` + (aleatorio() < 0.5 ? 'hihi' : 'bip!');
  return respostaCompleta;   // jovem em diante fala de verdade (motor de conversa + o que aprendeu)
}

// ---------------------------------------------------------------- evolução (estilo Digimon, regras próprias)
export function proximaForma(x) {
  const c = x.c, v = x.vida;
  const t = proximaPorTabela(x); if (t !== undefined) return t;
  switch (x.estagio) {
    case 'ovo': return bebeInicial(Number.isFinite(x.horaAtual) ? x.horaAtual : new Date().getHours(), c.carinhos);
    case 'bebe': return c.erros <= 2 ? 'pipoquinha' : 'rabisco';
    case 'crianca': {
      const pontos = { bolota: c.carinhos * 1.0, parafuso: c.treinos * 2.2 + c.vitorias * 3, pirilampo: c.conversas * 1.4 + c.palavras * 0.6 };
      return Object.entries(pontos).sort((a, b) => b[1] - a[1])[0][0];
    }
    case 'jovem': {
      if (x.forma === 'bolota') return c.erros <= 3 ? 'xodozao' : 'ranzinza';
      if (x.forma === 'parafuso') return c.vitorias >= Math.max(3, c.batalhas * 0.6) ? 'trator' : 'corisco';
      return c.palavras >= 40 ? 'professor' : 'vagalume';
    }
    case 'adulto': {
      const p = { guardiao: v.treinos * 1.5 + v.vitorias * 4, inventor: v.conversas * 1.2, maestro: v.carinhos * 1.0 };
      return Object.entries(p).sort((a, b) => b[1] - a[1])[0][0];
    }
    case 'mestre': return (v.erros <= 10 && v.diasCuidados >= 45) ? 'lendario' : null;
    default: return null;
  }
}
// A mesma decisão atende a interface e a transição; nunca evoluir por fora da regra.
export function estadoEvolucao(x) {
  if (!x || !ESTAGIOS.includes(x.estagio)) return { ok:false, codigo:'invalido', texto:'Estado inválido.' };
  if (x.estagio === 'lenda') return {ok:false,codigo:'lenda',texto:'Lenda: a vida e a exploração continuam.'};
  if (x.hibernando) return {ok:false,codigo:'hibernacao',texto:'Acorde o Xodó antes de continuar.'};
  if (x.estagio==='ovo' && (!x.inicio?.alimentou||!x.inicio?.acariciou)) return {ok:false,codigo:'incubacao',texto:'Para nascer, falta '+[!x.inicio?.alimentou?'alimento':null,!x.inicio?.acariciou?'carinho':null].filter(Boolean).join(' e ')+'.'};
  if (!Number.isFinite(x.minutosEstagio)||x.minutosEstagio < DURACAO_MIN[x.estagio]) return {ok:false,codigo:'tempo',texto:'Ainda falta tempo de experiência neste estágio.',restamMin:Math.max(0,DURACAO_MIN[x.estagio]-(Number.isFinite(x.minutosEstagio)?x.minutosEstagio:0))};
  if (x.estagio==='jovem' && x.forma==='parafuso' && x.c.batalhas<3) return {ok:false,codigo:'batalhas',texto:'Parafuso precisa participar de mais '+(3-x.c.batalhas)+' batalha(s).'};
  if (x.estagio==='mestre' && x.vida.erros>10) return {ok:false,codigo:'limite-erros',texto:'A regra atual da Lenda exige até 10 erros acumulados. Ainda não existe uma rota de recuperação para este limite.'};
  if (x.estagio==='mestre' && x.vida.diasCuidados<45) return {ok:false,codigo:'dias-cuidado',texto:'Faltam '+(45-x.vida.diasCuidados)+' dia(s) de cuidado para disputar a forma Lenda.'};
  const nova=proximaForma(x);
  if (!nova||!FORMAS[nova]||ESTAGIOS.indexOf(FORMAS[nova].estagio)!==ESTAGIOS.indexOf(x.estagio)+1) return {ok:false,codigo:'sem-rota',texto:'Não há próxima forma válida para esta trajetória.'};
  return {ok:true,codigo:'pronto',texto:'Pronto para evoluir para '+FORMAS[nova].nome+'.',forma:nova};
}
export function podeEvoluir(x) { return estadoEvolucao(x).ok; }
export function evoluir(x, agora = Date.now()) {
  const decisao = estadoEvolucao(x); if (!decisao.ok) return null; const nova = decisao.forma;
  const antiga = x.forma;
  x.evolucoesAnteriores = Array.isArray(x.evolucoesAnteriores) ? x.evolucoesAnteriores.slice(-19) : [];
  x.evolucoesAnteriores.push({ forma: antiga, estagio: x.estagio, minutosEstagio: x.minutosEstagio, em: agora });
  x.forma = nova; x.estagio = FORMAS[nova].estagio; x.minutosEstagio = 0;
  for (const k of Object.keys(x.c)) x.c[k] = 0;            // como no V-Pet: contadores zeram na evolução
  x.gostoE = zerosGosto();
  x.alerta = null;
  if (!x.descobertas.includes(nova)) x.descobertas.push(nova);
  if (x.estagio === 'crianca') x.vocabulario.push('oi', 'tchau', 'comida', 'brincar');
  registrar(x, `Evoluiu: ${FORMAS[antiga].nome} → ${FORMAS[nova].nome}!`, agora);
  return { de: antiga, para: nova };
}
export function marcarDiaCuidado(x, agora = Date.now()) {
  const dia = new Date(agora).toISOString().slice(0, 10);
  if (x.ultimoDiaCuidado !== dia) { x.ultimoDiaCuidado = dia; x.vida.diasCuidados++; }
}
// renascer (opcional, nunca obrigatório): começa de novo herdando 10% dos contadores de vida
export function renascer(x, agora = Date.now()) {
  const novo = novoXodo(x.nome, agora);
  novo.geracao = x.geracao + 1; novo.heranca = { de: x.forma, vida: { ...x.vida } };
  for (const k of Object.keys(novo.vida)) novo.vida[k] = Math.floor((x.vida[k] || 0) * 0.1);
  for (const k of INTERESSES) novo.gosto[k] = Math.floor(((x.gosto || {})[k] || 0) * 0.1);
  novo.descobertas = [...new Set([...x.descobertas])]; novo.vocabulario = x.vocabulario.slice(0, 200);
  registrar(novo, `Geração ${novo.geracao}: renasceu herdando a memória de ${FORMAS[x.forma].nome}.`, agora);
  return novo;
}
// Morte física: reinício completo. Não herda conhecimento, descobertas nem habitat construído.
export function morrerEVoltarAoOvo(x, motivo = 'dano físico', agora = Date.now()) {
  const nome = String(x?.nome || 'Xodó').slice(0, 24), geracao = Math.max(1, Number(x?.geracao) || 1) + 1;
  const novo = novoXodo(nome, agora); novo.geracao = geracao; novo.morteAnterior = { motivo: String(motivo).slice(0, 100), em: agora };
  registrar(novo, `A vida anterior terminou por ${motivo}. Todo o aprendizado daquela vida foi apagado.` , agora);
  return novo;
}
// conferência de estado carregado (arquivo corrompido ou editado à mão não derruba o programa)
export function validar(x) {
  const base = novoXodo(x && x.nome);
  if (!x || typeof x !== 'object') return base;
  const r = { ...base, ...x }; r.ambienteV6=normalizarAmbiente(x.ambienteV6);r.museuV6=estadoMuseu(x.museuV6);r.mundosV6=estadoMundos(x.mundosV6);r.oficinaV6=estadoOficina(x.oficinaV6,{restaurando:true});r.aprendizadoV6=estadoAprendizado(x.aprendizadoV6);r.sensoresV6=estadoSensores(x.sensoresV6);r.fluxosV6=estadoFluxos(x.fluxosV6);r.criaturasV6=estadoCriaturas(x.criaturasV6);r.proximidadeV6=estadoProximidade(x.proximidadeV6);
  r.n = { ...base.n }; for (const k of Object.keys(base.n)) r.n[k] = lim(Number(x.n?.[k] ?? base.n[k]), k === 'peso' ? 1 : 0, k === 'peso' ? 99 : 100);
  r.c = { ...base.c }; for (const k of Object.keys(base.c)) r.c[k] = Math.max(0, Math.floor(Number(x.c?.[k]) || 0));
  r.vida = { ...base.vida }; for (const k of Object.keys(base.vida)) r.vida[k] = Math.max(0, Math.floor(Number(x.vida?.[k]) || 0));
  if (!FORMAS[r.forma]) r.forma = 'capsula';
  r.estagio = FORMAS[r.forma].estagio;
  r.descobertas = Array.isArray(x.descobertas) ? x.descobertas.filter(f => FORMAS[f]).slice(0, 50) : ['capsula'];
  if (!r.descobertas.includes(r.forma)) r.descobertas.push(r.forma);
  r.vocabulario = Array.isArray(x.vocabulario) ? x.vocabulario.filter(p => typeof p === 'string').map(p => p.slice(0, 20)).slice(0, 3000) : base.vocabulario;
  r.diario = Array.isArray(x.diario) ? x.diario.filter(d => d && typeof d.texto === 'string').slice(-400) : [];
  for (const k of ['minutosVida', 'minutosEstagio']) r[k] = Math.max(0, Number(x[k]) || 0);
  r.cocos = Math.max(0, Math.min(4, Math.floor(Number(x.cocos) || 0)));
  r.gosto = zerosGosto(); r.gostoE = zerosGosto(); for (const k of INTERESSES) { r.gosto[k] = Math.max(0, Math.floor(Number(x.gosto && x.gosto[k]) || 0)); r.gostoE[k] = Math.max(0, Math.floor(Number(x.gostoE && x.gostoE[k]) || 0)); }
  r.criados = Math.max(0, Math.floor(Number(x.criados) || 0));
  r.atrib = { forca: 10, agil: 10, vida: 10 }; for (const k of Object.keys(r.atrib)) r.atrib[k] = Math.max(0, Math.min(999, Number(x.atrib && x.atrib[k]))) || 10;
  r.objetivo = ['forte', 'rapido', 'saudavel', 'curtir'].includes(x.objetivo) ? x.objetivo : 'curtir'; r.treinoFav = ['boxe', 'corrida', 'banho'].includes(x.treinoFav) ? x.treinoFav : 'boxe';
  Object.assign(r, limparRoupas(x)); r.mundo = limparMundo(x); r.corpoEstilo = estiloValido(x.corpoEstilo); r.habitat = validarHabitat(x.habitat);
  r.evolucoesAnteriores = Array.isArray(x.evolucoesAnteriores) ? x.evolucoesAnteriores.filter(e => e && FORMAS[e.forma]).slice(-20) : [];
  r.economia = { moedas: 0, trabalhos: 0, qualidade: 0 }; for (const k of Object.keys(r.economia)) r.economia[k] = Math.max(0, Math.floor(Number(x.economia?.[k]) || 0));
  // 07/12: regras novas (carrinho, portal, descanso após morte, desgaste das peças). Tudo conferido: lixo vira o padrão.
  { const n0 = (v) => Math.max(0, Math.floor(Number(v) || 0)), obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}); const mapa = (o, max) => Object.fromEntries(Object.entries(obj(o)).slice(0, max).map(([k, v]) => [String(k).slice(0, 30), n0(v)]));
    const ca = obj(x.carrinho); r.carrinho = { construido: !!ca.construido, onde: String(ca.onde || 'casa').slice(0, 40), itens: mapa(ca.itens, 100) };
    const po = obj(x.portal); r.portal = { usouPrimeira: !!po.usouPrimeira, ultimoGiro: n0(po.ultimoGiro), pagos: n0(po.pagos), entradaSeq: Number.isSafeInteger(po.entradaSeq) ? Math.max(0, po.entradaSeq) : 0, ultimaEntradaPaga: Number.isSafeInteger(po.ultimaEntradaPaga) ? Math.max(0, po.ultimaEntradaPaga) : 0, estornoPendente: null, ultimo: po.ultimo && typeof po.ultimo === 'object' ? { numero: n0(po.ultimo.numero), id: String(po.ultimo.id || '').slice(0, 40), preco: n0(po.ultimo.preco), entradaId: n0(po.ultimo.entradaId) } : null };
    // Uma reserva persistida sem conclusão pertence a uma viagem interrompida: reembolsar ao carregar.
    const ep = obj(po.estornoPendente); if (Number.isSafeInteger(ep.id) && ep.id > 0 && ep.id === r.portal.ultimaEntradaPaga && Number.isSafeInteger(ep.preco) && ep.preco > 0 && ep.preco <= 100000) { r.economia.moedas += ep.preco; r.portal.pagos = Math.max(0, r.portal.pagos - 1); }
    const de = obj(x.descanso); r.descanso = Number(de.ate) > 0 ? { ate: Number(de.ate), minutos: n0(de.minutos), motivo: String(de.motivo || '').slice(0, 100) } : null;
    r.sessaoMundo = { itens: mapa(obj(x.sessaoMundo).itens, 100) }; r.mortes = n0(x.mortes); if (r.economia && typeof r.economia === 'object') r.economia.pagos = Array.isArray(x.economia?.pagos) ? x.economia.pagos.filter(k => typeof k === 'string' && k.length > 0 && k.length <= 60) : [];
    { const ap = obj(x.apontar); r.apontar = { pedidos: n0(ap.pedidos), foi: n0(ap.foi), recusou: n0(ap.recusou) }; }
    r.mundosLembrados = Object.fromEntries(Object.entries(obj(x.mundosLembrados)).slice(0, 200).map(([k, v]) => { const m = obj(v); return [String(k).slice(0, 40), { nome: String(m.nome || k).slice(0, 60), visitas: n0(m.visitas), primeira: n0(m.primeira), ultima: n0(m.ultima), trouxe: n0(m.trouxe) }]; }));
    r.desgaste = { pecas: Object.fromEntries(Object.entries(obj(obj(x.desgaste).pecas)).slice(0, 12).map(([k, v]) => [String(k).slice(0, 12), Math.max(0, Math.min(100, Number(v) || 0))])) }; }
  r.inventarioComida = {}; const inv=x.inventarioComida&&typeof x.inventarioComida==='object'?x.inventarioComida:base.inventarioComida; for(const [k,n] of Object.entries(inv).slice(0,600)) r.inventarioComida[String(k).slice(0,30)]=Math.max(0,Math.floor(Number(n)||0));
  r.inventarioRemedios={kit:Math.max(0,Math.floor(Number(x.inventarioRemedios?.kit??base.inventarioRemedios.kit)||0))};
  r.inicio={passo:Math.max(0,Math.min(2,Math.floor(Number(x.inicio?.passo)||0))),alimentou:!!x.inicio?.alimentou,acariciou:!!x.inicio?.acariciou};
  if(r.estagio==='ovo'&&(!x.inicio||typeof x.inicio!=='object')){r.inventarioComida={bateria:1};r.inventarioRemedios={kit:0};r.n.energia=35;}
  const livros=x.livros&&typeof x.livros==='object'?x.livros:base.livros;
  r.livros={
    inventario:Array.isArray(livros.inventario)?[...new Set(livros.inventario.filter(k=>typeof k==='string').map(k=>k.slice(0,40)))].slice(0,200):[],
    lidos:Array.isArray(livros.lidos)?[...new Set(livros.lidos.filter(k=>typeof k==='string').map(k=>k.slice(0,40)))].slice(0,500):[],
    conhecimento:{}
  };
  if(livros.conhecimento&&typeof livros.conhecimento==='object')for(const [k,n] of Object.entries(livros.conhecimento).slice(0,200))r.livros.conhecimento[String(k).slice(0,60)]=Math.max(0,Math.min(10000,Math.floor(Number(n)||0)));
  r.livros.inventario=r.livros.inventario.filter(k=>!r.livros.lidos.includes(k));
  r.competencias = { ...base.competencias }; for (const k of Object.keys(r.competencias)) r.competencias[k] = Math.max(0, Math.min(100, Number(x.competencias?.[k] ?? r.competencias[k]) || 0));
  if (Number.isFinite(x.horaAtual)) r.horaAtual = ((Math.floor(x.horaAtual) % 24) + 24) % 24; else delete r.horaAtual;
  r.comidas = {}; if (x.comidas && typeof x.comidas === 'object') for (const [k, n] of Object.entries(x.comidas).slice(0, 600)) r.comidas[String(k).slice(0, 30)] = Math.max(0, Math.floor(Number(n) || 0));
  r.objetosUsados = {}; if (x.objetosUsados && typeof x.objetosUsados === 'object') for (const [k, n] of Object.entries(x.objetosUsados).slice(0, 900)) r.objetosUsados[String(k).slice(0, 40)] = Math.max(0, Math.floor(Number(n) || 0));
  for (const k of ['manha', 'doente', 'dormindo', 'luzApagada', 'hibernando']) r[k] = !!x[k];
  r.nome = String(x.nome || 'Xodó').slice(0, 24);
  r.ultimoTick = Number.isFinite(x.ultimoTick) ? x.ultimoTick : Date.now();
  return r;
}

// ---------------------------------------------------------------- ponte XODÓ → ROBOFICINA (18/11/2026)
// O XODÓ é o "estágio infantil" do robô: a ficha leva nome, forma, personalidade (medida pelo que o doug mais fez) e vocabulário,
// para o corpo da ROBOFICINA nascer já com a história dele. Só LÊ o estado; não muda nada do bichinho.
// Autoria: infraestrutura escrita pelo Claude. O que está na ficha (vocabulário, personalidade) veio do uso real do doug com o bichinho.
export const ROSTO_PARA_ROBO = { xodo: 'eilik', emo: 'emo', eilik: 'eilik', loona: 'loona', bmo: 'bmo' };
export function fichaRobo(x, agora = Date.now()) {
  const f = FORMAS[x && x.forma] || FORMAS.capsula;
  const v = (x && x.vida) || {};
  const soma = Math.max(1, (v.carinhos || 0) + (v.treinos || 0) + (v.conversas || 0));
  const raz = (n) => +(((n || 0) / soma)).toFixed(3);
  return {
    ponte: 'xodo_para_roboficina_v1', gerado_em: new Date(agora).toISOString(),
    nome: String((x && x.nome) || 'Xodó').slice(0, 24), geracao: (x && x.geracao) || 1,
    forma: (x && FORMAS[x.forma]) ? x.forma : 'capsula', forma_nome: f.nome, estagio: f.estagio, estagio_nome: NOME_ESTAGIO[f.estagio],
    fase_do_robo: ['ovo', 'bebe', 'crianca'].includes(f.estagio) ? 'infantil' : 'crescido',
    robo_base: ROSTO_PARA_ROBO[f.corpo.rosto] || 'eilik',
    corpo: JSON.parse(JSON.stringify(f.corpo)),
    minutos_de_vida: Math.floor((x && x.minutosVida) || 0),
    personalidade: { carinho: raz(v.carinhos), treino: raz(v.treinos), conversa: raz(v.conversas), disciplina: Math.round(((x && x.n && x.n.disciplina) || 0)), erros_de_cuidado: v.erros || 0, dias_cuidados: v.diasCuidados || 0 },
    formas_descobertas: (Array.isArray(x && x.descobertas) ? x.descobertas : []).filter(k => FORMAS[k]).slice(0, 50),
    vocabulario: (Array.isArray(x && x.vocabulario) ? x.vocabulario : []).filter(p => typeof p === 'string').slice(-300).map(p => p.slice(0, 20)),
  };
}

// ---------------------------------------------------------------- quarto interativo (01/12): interesses, sujeira e comida
// cada uso de objeto soma um ponto no interesse dele (vida toda e estágio atual): é isso que abre as evoluções novas
export function registrarUso(x, interesse, objetoId, n = 1) {
  if (INTERESSES.includes(interesse)) { x.gosto[interesse] = (x.gosto[interesse] || 0) + n; x.gostoE[interesse] = (x.gostoE[interesse] || 0) + n; }
  if (objetoId) { const k = String(objetoId).slice(0, 40); x.objetosUsados[k] = (x.objetosUsados[k] || 0) + 1; }
  return x.gosto[interesse] || 0;
}
export function limparUma(x) {
  if (x.cocos <= 0) return { ok: false, texto: 'Não tem sujeira aqui.', emocao: 'neutro' };
  x.cocos--; x.n.higiene = lim(x.n.higiene + 10); registrarUso(x, 'limpeza', 'sujeira');
  return { ok: true, texto: x.cocos ? 'Uma a menos!' : 'Tudo limpinho!', emocao: 'feliz' };
}
export function registrarComida(x, tipo) { const k = String(tipo).slice(0, 30); x.comidas[k] = (x.comidas[k] || 0) + 1; registrarUso(x, 'comida', 'comida_' + k); }

// ---------------------------------------------------------------- atributos e treino por dia da semana (ideia estudada no Nanomon, regras próprias)
// Boxe sobe FORÇA e baixa AGILIDADE; Corrida sobe AGILIDADE e baixa VIDA; Banho de óleo sobe VIDA e baixa FORÇA. Cada dia da semana é "dia" de um treino
// (+50% nesse dia); o treino favorito dele rende +25%. O objetivo de vida (forte, rápido, saudável ou curtir) dá +20% no atributo que ele quer.
export const TREINOS = { boxe: { nome: 'Boxe', emoji: '🥊', sobe: 'forca', desce: 'agil' }, corrida: { nome: 'Corrida', emoji: '🏃', sobe: 'agil', desce: 'vida' }, banho: { nome: 'Banho de óleo', emoji: '🛁', sobe: 'vida', desce: 'forca' } };
export const DIA_DE = ['livre', 'boxe', 'corrida', 'banho', 'boxe', 'corrida', 'livre'];     // domingo..sábado ('livre' = qualquer treino rende normal)
export const OBJETIVO_ATRIB = { forte: 'forca', rapido: 'agil', saudavel: 'vida', curtir: null };
export function treinarAtributo(x, tipo, diaSemana = new Date().getDay()) {
  const t = Object.hasOwn(TREINOS, tipo) ? TREINOS[tipo] : null; if (!t) return { ok: false, texto: 'Esse treino não existe.' };
  if (x.dormindo) return { ok: false, texto: 'Dormindo não dá pra treinar.' };
  if (x.estagio === 'ovo' || x.estagio === 'bebe') return { ok: false, texto: 'Ainda sou pequeno pra esse treino!' };
  if (x.n.energia < 12) return { ok: false, texto: 'Tô sem bateria pra treinar…' };
  let ganho = 3; const dia = DIA_DE[((diaSemana % 7) + 7) % 7];
  if (dia === tipo) ganho *= 1.5; if (x.treinoFav === tipo) ganho *= 1.25; if (OBJETIVO_ATRIB[x.objetivo] === t.sobe) ganho *= 1.2;
  ganho = +ganho.toFixed(2);
  x.atrib[t.sobe] = Math.min(999, +(x.atrib[t.sobe] + ganho).toFixed(2)); x.atrib[t.desce] = Math.max(1, +(x.atrib[t.desce] - ganho / 3).toFixed(2));
  x.n.energia = lim(x.n.energia - 8); x.c.treinos++; x.vida.treinos++; registrarUso(x, 'esporte', 'treino_' + tipo);
  return { ok: true, texto: `${t.emoji} ${t.nome}! ${t.sobe} +${ganho}${dia === tipo ? ' (é o dia desse treino!)' : ''}`, ganho, dia };
}
