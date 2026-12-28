// app.js — tela do XODÓ. Escrito pelo Claude em 16/11/2026 (infraestrutura).
import * as THREE from 'three';
import * as M001 from './m001_v5.js';
import * as MV6 from './manutencao_v6.js';
import { normalizarAmbiente, rotaQuarto, segmentoQuarto } from './ambiente_v6.js';
import * as MU from './museu_v6.js';
import * as WM from './mundo_regras_v6.js';
import * as FV from './fisica_vertical_v6.js';
import * as ME from './mecanismos_v6.js';
import * as AV from './aprendizado_v6.js';
import * as SV from './sensores_v6.js';
import { rotaEstatica, segmentoLivre } from './rota_estatica_v6.js';
import * as VV from './vale_vertical_v6.js';
import * as FL from './fluxo_visita_v6.js';
import * as RT from './retorno_v6.js';
import * as PI from './ida_portal_v6.js';
import { LIMITES, amortecerJunta } from './juntas_v6.js';
import * as CR from './criaturas_v6.js';
import * as PX from './proximidade_v6.js';
import { criarEstacao, renderArvore, adicionarCatalogo } from './m001_ui.js';
import { montarMapaEvolucao } from './mapa_evolucao_v6.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FORMAS, ESTAGIOS, NOME_ESTAGIO, DURACAO_MIN, novoXodo, passarTempo, CUIDADOS, treinar, brincar, batalhar, aprenderPalavras, falaDoEstagio,
  podeEvoluir, estadoEvolucao, evoluir, proximaForma, registrar, marcarDiaCuidado, renascer, validar, fichaRobo, registrarUso, limparUma, registrarComida, TREINOS, DIA_DE, treinarAtributo, morrerEVoltarAoOvo } from './xodo.js';
import { receitaEvolucao, regraBatalha, regraTreino, regraCuidado } from './minerador.js';
import { MotorEmocional } from './nucleo/emocao.js';
import { Voz } from './nucleo/voz.js';
import { Conversa } from './nucleo/conversa.js';
import { Aprendiz, api } from './nucleo/aprendizado.js';
import { NOMES_PT } from './nucleo/rosto.js';
import { mat, caixa, cilindro, esfera, torno } from './nucleo/pecas.js';
import { montarForma } from './formas.js';
import { preencherPrevias } from './previas_n5.js';
import { CATEGORIAS } from './comidas.js';
import { Atencao, AREAS, sortearAchado, nosDoAchado, sortearPasseio, utilidade } from './achados.js';
import { tocar, somDaComida, estado as estadoSom } from './sons.js';
import { ROUPAS, ROUPA_POR_ID, SLOTS, vestir, tirar, ganharRoupa, sortearRoupa } from './roupas.js';
import { aplicarRoupas } from './roupas3d.js';
import { ESTILOS, corpoEfetivo, estiloValido, MODELOS, MODELO_POR_ID, nomeDoEstilo, perfilCorporal } from './corpos.js';
import { gerarMundo, explorarCelula, percentualDoMundo, explorado as exploradoDe, zonaDaPesca, resultadoPesca, rodarMasmorra, LADO } from './mundo.js';
import { MOVEIS, MUNDOS, validarHabitat, adicionarComodo, removerComodo, ligarComodos, sortearPortal, comprarMovel, colocarMovel, consertar } from './habitat.js';
import { criarQuarto, SALA } from './quarto.js';
import { validarMundo, caixasDoMundo, bloqueia, pontoLivre, alvoNoMundo, candidatosColisao, ESCALA as ESC_STUDIO } from './studio_dados.js';
import { montarMundo3D } from './studio3d.js';
import * as RJ from './regras_jogo.js';          // 07/12: slots, carrinho, dado de 100, morte-reinício, reset, roupas que rasgam, desgaste
import { iniciarTour } from './tour.js';
import { criarInteracao, MODOS } from './interacao.js';
import { Cerebro, POR_ID, CATALOGO, NEC, aplicarUso, nosDoUso, interesseDoCriado, efeitoVerdadeiro, COMIDAS, comer } from './objetos.js';
import { montarObjeto, specPrimitiva, specDesenho, specDeArquivo, comoObjeto, FORMAS_PRONTAS } from './meus_objetos.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PARAM = new URLSearchParams(location.search);
const SAVE_V7=PARAM.get('flags')?.split(',').includes('saveV7')&&!PARAM.get('forma');
let armazenamentoV7=null, pausarV7=false, consumoV7=false;

// ------------------------------------------------------------ cena 3D (quartinho)
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: PARAM.has('foto') });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#cena').prepend(renderer.domElement);
const cena = new THREE.Scene(); cena.background = new THREE.Color(0x24172e);
cena.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(34, 1, 2, 20000); camera.position.set(0, 260, 600);
const controles = new OrbitControls(camera, renderer.domElement); controles.target.set(0, 70, -30); controles.enableDamping = true; controles.maxPolarAngle = Math.PI * 0.48; controles.minDistance = 150; controles.maxDistance = 1800;
const hemi = new THREE.HemisphereLight(0xfff0f6, 0x3a2848, 0.7); cena.add(hemi);
const sol = new THREE.DirectionalLight(0xffffff, 2); sol.position.set(200, 500, 300); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -560, right: 560, top: 520, bottom: -520, far: 1800 }); cena.add(sol);
const quarto = criarQuarto(cena);      // 01/12: quartinho com objetos de verdade (quarto.js)

// ------------------------------------------------------------ estado
let X = null, modelo = null, emocao = new MotorEmocional('brincalhao'), voz = new Voz('xodo'), conversa = new Conversa('Xodó');
const aprendiz = new Aprendiz('xodo'); conversa.aprendiz = aprendiz;
let cerebro = new Cerebro(), atencao = new Atencao(); let meus = [], inter = null, achados = [], passeando = false, visita = null;
const LIVROS=[{id:'natureza',nome:'Atlas da Natureza',emoji:'🌿',tema:'natureza',pontos:14,preco:8},{id:'espaco',nome:'Viagem pelo Espaço',emoji:'🚀',tema:'espaço',pontos:16,preco:10},{id:'conversa',nome:'Jeitos de Conversar',emoji:'💬',tema:'conversação',pontos:18,preco:12},{id:'maquinas',nome:'Máquinas e Invenções',emoji:'⚙️',tema:'tecnologia',pontos:16,preco:10},{id:'arte',nome:'Formas, Cores e Arte',emoji:'🎨',tema:'arte',pontos:14,preco:9},{id:'emocao',nome:'Entendendo Sentimentos',emoji:'💗',tema:'emoções',pontos:18,preco:12}];
function livrosEstado(){X.livros||={inventario:[],lidos:[],conhecimento:{}};X.livros.inventario||=[];X.livros.lidos||=[];X.livros.conhecimento||={};return X.livros;}
function ganharLivro(id,origem='mundo'){const l=LIVROS.find(q=>q.id===id),e=livrosEstado();if(!l||e.inventario.includes(id)||e.lidos.includes(id))return false;e.inventario.push(id);registrar(X,`Encontrou o livro ${l.nome} (${origem}).`);falar(`Encontrei um livro: ${l.nome}!`,'surpreso');return true;}
function lerLivro(id){const l=LIVROS.find(q=>q.id===id),e=livrosEstado();if(!l||!e.inventario.includes(id))return false;e.inventario=e.inventario.filter(q=>q!==id);e.lidos.push(id);e.conhecimento[l.tema]=(e.conhecimento[l.tema]||0)+l.pontos;X.competencias.inteligencia=Math.min(100,(X.competencias.inteligencia||0)+Math.ceil(l.pontos/4));aprendiz.episodio('livro_conhecimento',`ler_${id}`,`Leu ${l.nome}; incorporou ${l.pontos} pontos sobre ${l.tema}.`,'livro_pre_treinado',[{nome:`conhecimento_${l.tema}_${e.lidos.length}`,tipo:'conhecimento',camada:'memoria',texto:`Conhecimento incorporado do livro ${l.nome}: tema ${l.tema}, intensidade ${l.pontos}.`}]);registrar(X,`Leu ${l.nome} e incorporou conhecimento sobre ${l.tema} ao próprio grafo.`);falar(`Terminei ${l.nome}. Agora sei mais sobre ${l.tema}!`,'orgulhoso');salvarEstado();return true;}
let fatorTempo = 1, abaAtual = 'cuidar', ultimoEp = null, exprAte = 0, exprAtual = 'neutro', pos = new THREE.Vector2(0, 0), alvo = null, ang = 0, fase = 0, evoluindo = 0, alimentando=false;
const comidasNoChao=new Map();
let anelPontos=[], ultimoPonto=0, ultimoAvisoPeca={};
// ?forma= é só para ver uma forma: não grava por cima do seu Xodó
const salvarEstado = async () => { if (!X || PARAM.get('forma') || pausarV7 || (SAVE_V7&&(consumoV7||evoluindo))) return; if(X.ambienteV6)quarto.capturarAmbiente(X.ambienteV6); X.emocao = emocao.exportar(); X.conversa = conversa.exportar(); X.cerebro = cerebro.exportar(); X.atencao = atencao.exportar(); try { if(SAVE_V7){if(!armazenamentoV7?.leader)throw Error('Outra aba controla a gravação');await armazenamentoV7.persist(X);}else await api('/api/estado/gravar', { slot: 'xodo', estado: X }); $('#stSalvo').textContent = 'salvo ' + new Date().toLocaleTimeString('pt-BR'); return true; } catch (e) { $('#stSalvo').textContent = 'não salvou: ' + e.message; return false; } };

function habitat() { X.habitat = validarHabitat(X.habitat); return X.habitat; }
const NIVEL_BASE = { ovo:0, bebe:2, crianca:6, jovem:13, adulto:23, mestre:46, lenda:81 };
function nivelDesenvolvimento() { if(!X||X.estagio==='ovo')return 0; const b=NIVEL_BASE[X.estagio]||0, a=Math.floor(((X.competencias?.inteligencia||0)+(X.competencias?.autonomia||0)+(X.vida?.diasCuidados||0))/15); return Math.min(100,b+a); }
const NIVEL_ABA = { cuidar:0, brincar:4, conversar:2, objetos:8, trabalho:8, roupas:8, habitat:13, mundo:0, studio:2, evolucao:0, diario:0, ajustes:0, ajuda:0 };
function atualizarDesbloqueios() { if(!X)return; const n=nivelDesenvolvimento(); document.querySelectorAll('#fita [data-aba]').forEach(b=>{const req=NIVEL_ABA[b.dataset.aba]||0,off=n<req;b.disabled=off;b.classList.toggle('bloq',off);b.title=off?`Desbloqueia no nível ${req}`:'';}); }
let estacaoM001=null;
function initM001(){estacaoM001=criarEstacao({THREE,escala:ESC_STUDIO,cena,renderer,camera,controles,estado:()=>X,visita:()=>visita,disponivel:()=>!!(X&&X.estagio!=='ovo'&&visita?.mundo.id==='M001'&&!X.dormindo&&!X.hibernando&&!RJ.descansando(X)&&!evoluindo),irAte:([x,z],abrir)=>{if(Math.hypot(pos.x-x,pos.y-z)<=45)return abrir();irRotaM001([x,z],abrir);},registrar:t=>registrar(X,t),atualizar:renderLateral,salvar:salvarEstado})}
function irRotaM001(dest,final){const v=visita;if(!v||v.mundo.id!=='M001')return false;const r=M001.rotaM001([pos.x,pos.y],dest,ESC_STUDIO,(x,z)=>bloqueia(v.caixas,x,z,v.chaoY));if(!r){falar('Não encontrei uma rota livre. Ajude-me a contornar.','curioso');return false}const proximo=()=>{if(visita!==v)return;const p=r.shift();if(!p){final();return}alvo=new THREE.Vector2(...p);chegada=proximo};proximo();return true}
function voltarUltimaEvolucao() {
  if(porta.indo||porta.transitando)return falar('Finalize a viagem antes de restaurar o corpo.','neutro');
  if(visita?.vertical||visita?.mecanismos||visita?.mundo.id===FV.LAB)return falar('Volte ao quarto antes de restaurar o corpo.','neutro');
  if(MV6.emServico(X))return falar('Finalize o serviço da oficina primeiro.','neutro');
  const hist = Array.isArray(X.evolucoesAnteriores) ? X.evolucoesAnteriores : [], e = hist.pop();
  if (!e || !FORMAS[e.forma]) return falar('Não há uma evolução anterior para restaurar.', 'triste');
  X.forma = e.forma; X.estagio = FORMAS[e.forma].estagio; X.minutosEstagio = Math.max(0, e.minutosEstagio || 0); X.evolucoesAnteriores = hist;
  registrar(X, `Restaurou a evolução anterior: ${FORMAS[e.forma].nome}.`); trocarModelo(); renderPainel(); abrirZoom(); salvarEstado();
}
function reciclarParaOvo(manterConhecimento) {
  if(visita||porta.transitando||porta.indo)return falar('Volte ao quarto e finalize a viagem primeiro.','neutro');cancelarIdaV6();
  if(MV6.emServico(X))return falar('Finalize o serviço da oficina primeiro.','neutro');
  const nome = X.nome, geracao = X.geracao + 1, vocab = manterConhecimento ? [...X.vocabulario] : ['bip', 'mã'];
  const descobertas = manterConhecimento ? [...X.descobertas] : ['capsula']; const antigoHabitat = X.habitat;
  const n = novoXodo(nome); n.geracao = geracao; n.vocabulario = vocab; n.descobertas = descobertas; n.habitat = antigoHabitat; n.conhecimentoMantido = manterConhecimento;
  registrar(n, `Reciclado para ovo (${manterConhecimento ? 'conhecimento mantido' : 'conhecimento reiniciado'}).`); X = n; trocarModelo(); fecharZoom(); renderPainel(); salvarEstado();
}

function trocarModelo() {
  if (modelo) { cena.remove(modelo); modelo.userData.liberarN5?.(); }
  const corpoE = corpoEfetivo(FORMAS[X.forma].corpo, X.corpoEstilo); modelo = montarForma(X.forma, { ...FORMAS[X.forma], corpo: corpoE }); cena.add(modelo); aplicarRoupas(modelo, corpoE, X.vestido);
  voz = new Voz(FORMAS[X.forma].corpo.rosto || 'xodo'); voz.perfil = { ...voz.perfil, tom: { ovo: 2, bebe: 2, crianca: 1.9, jovem: 1.7, adulto: 1.45, mestre: 1.25, lenda: 1.1 }[X.estagio] || 1.6 };
  voz.ligada = vozLigada; voz.sons = vozLigada;
  conversa.nome = X.nome;
  sincronizarPecasAtivas(); renderLateral();
}
function expr(nome, s = 3) { const r = modelo?.userData.rosto; if (r && r.definir(nome)) { exprAtual = nome; exprAte = performance.now() + s * 1000; } }
let balaoT = 0;
function falar(texto, e) {
  if (!texto) return;
  const t = falaDoEstagio(X, texto);
  if (e) expr(e, Math.max(2, t.length / 12));
  const b = $('#balao'); b.innerHTML = `${esc(t)}<small>${esc(FORMAS[X.forma].nome)} · ${esc(NOMES_PT[exprAtual] || exprAtual)}</small>`; b.style.display = 'block';
  clearTimeout(balaoT); balaoT = setTimeout(() => { b.style.display = 'none'; }, Math.max(3500, t.length * 70));
  const ch = $('#chat'); if (ch) { ch.insertAdjacentHTML('beforeend', `<div class="m ele">${esc(t)}</div>`); ch.scrollTop = 1e9; }
  if (X.estagio === 'ovo' || X.estagio === 'bebe') voz.bipes(e || 'neutro'); else voz.falar(t, { emocao: e });
}

// ------------------------------------------------------------ quartinho: usar objetos e aprender com eles (01/12)
let chegada = null, tempoAuto = 8, pulsos = [], motivoAtual = 'pedido do doug';
const SEM_USO = new Set(['abajur', 'janela', 'lixeira']);
function balancarSaco(info) { const s = info && info.grupo && info.grupo.userData.saco; if (!s) return; let i = 0; const t = setInterval(() => { s.rotation.z = Math.sin(i * 0.9) * 0.5 * (1 - i / 14); if (++i > 14) { clearInterval(t); s.rotation.z = 0; } }, 45); }
const FALAS_USO = { cama: 'Hmm, que caminha gostosa…', carregador: 'Carregando na estação!', banheira: 'Splash! Limpinho!', almofada: 'Macio demais!', caixa: 'Olha quanto brinquedo!', bola: 'Gol! Pega a bola!',
  estante: 'Li uma coisa nova!', teclado: 'Plim plim plim!', telinha: 'Fase nova! Quase!', planta: 'Cresce, plantinha!', cavalete: 'Olha o meu quadro!', espelho: 'Que lindo eu sou!', esteira: 'Corre, corre, corre!' };
const nomeNec = { alegria: 'alegria', energia: 'energia', higiene: 'higiene', sono: 'sono', saude: 'saúde', disciplina: 'disciplina' };
function objetoDe(id) { const b = POR_ID[id]; if (b) return { id, nome: b.nome, cat: b.cat, interesse: b.interesse }; const m = meus.find(q => q.id === id); if (!m) return null; const o = comoObjeto(m); o.interesse = interesseDoCriado(o); return o; }
function pulsar(info) { if (info && info.grupo) pulsos.push({ g: info.grupo, t0: performance.now(), s0: info.grupo.scale.x }); }
function posicaoSolida(x,z,ignorar=null,raio=34){if(visita){const m=Math.max(0,visita.mundo.area*ESC_STUDIO/2-40);return new THREE.Vector2(Math.max(-m,Math.min(m,x)),Math.max(-m,Math.min(m,z)));}let px=x,pz=z;for(let volta=0;volta<3;volta++)for(const o of quarto.objs.values()){if(o.id===ignorar||o.id==='janela'||o.id==='espelho'||!o.grupo.visible||o.quebrado)continue;const dx=px-o.x,dz=pz-o.z,d=Math.hypot(dx,dz),min=raio+Math.max(12,o.raio*.72);if(d<min){const ux=d>.01?dx/d:1,uz=d>.01?dz/d:0;px=o.x+ux*min;pz=o.z+uz*min;}}return new THREE.Vector2(Math.max(SALA.xmin,Math.min(SALA.xmax,px)),Math.max(SALA.zmin,Math.min(SALA.zmax,pz)));}
function irAte(id, depois) {
  const o = quarto.objs.get(id); if (!o) return; const dx = pos.x - o.x, dz = pos.y - o.z, d = Math.hypot(dx, dz) || 1, k = Math.min(o.raio * .72 + 34, d);
  alvo = new THREE.Vector2(Math.max(SALA.xmin, Math.min(SALA.xmax, o.x + dx / d * k)), Math.max(SALA.zmin, Math.min(SALA.zmax, o.z + dz / d * k))); chegada = depois;
}
function usarObjeto(id, quem = 'doug', semAndar = false) {
  if (String(id).startsWith('achado_')) { if(!visita)pegarAchado(id, 'doug'); return; }
  if (!X || evoluindo || visita || MV6.emServico(X)) return; const info = quarto.objs.get(id); if (!info || !info.grupo.visible || info.quebrado) return;
  if(SAVE_V7&&comidasNoChao.has(id)){tentarComerItem(id);return;}
  if (id === 'portal') { cliqueNaPorta(); return; }        // 07/12: abre; 2º toque ele anda até ela e puxa a alavanca (Livro Mestre 18.1)
  if(id==='estante'&&livrosEstado().inventario.length){const livro=livrosEstado().inventario[0];lerLivro(livro);renderPainel();return;}
  if (id === 'abajur') { pulsar(info); cuidar('luz'); return; }
  if (id === 'lixeira') { pulsar(info); falar('A lixeirinha! Arraste a sujeira até ela (mãozinha) ou clique na sujeira.', 'curioso'); return; }
  if (id === 'janela') { falar(X.luzApagada ? 'Lá fora é noite! Olha as estrelas!' : 'Que dia bonito lá fora!', 'surpreso'); return; }
  if (X.estagio === 'ovo') { falar('A cápsula ainda não abriu. Faça carinho e espere.', 'sono'); return; }
  if (X.hibernando) { falar('Ele está hibernando: faça carinho e dê comida primeiro.', 'sono'); return; }
  if (X.dormindo && id !== 'cama') { falar('Zzz… ele está dormindo.', 'sono'); return; }
  pulsar(info); motivoAtual = quem === 'xodo' ? motivoAtual : 'pedido do doug';
  if (semAndar) executarUso(id, quem); else irAte(id, () => executarUso(id, quem));
}
function executarUso(id, quem) {
  const o = objetoDe(id); if (!o || !X) return; const antes = { ...X.n }; let real = {};
  const info = quarto.objs.get(id);
  if (id === 'carregador') { const antesE=X.n.energia;X.n.energia=Math.min(100,X.n.energia+30);falar('Encostei na estação. Minha energia está subindo!', 'feliz');real={energia:+(X.n.energia-antesE).toFixed(2)}; }
  else if (id === 'banheira') { cuidar('limpar'); }
  else if (id === 'cama') { if (!X.luzApagada) cuidar('luz'); X.dormindo = true; pos.set(info.x + 10, info.z); alvo = null; falar(FALAS_USO.cama, 'sono'); }
  else if (id === 'saco') {
    const t = treinarAtributo(X, 'boxe'); if (!t.ok) { falar(t.texto, 'triste'); return; }
    balancarSaco(info); tocar('golpe'); emocao.evento('vitoria', 0.3); falar(t.texto, 'determinado'); real = { disciplina: 3, energia: -8 };
  }
  else { real = aplicarUso(X, o); }
  if (!Object.keys(real).length) for (const k of NEC) { const d = +(X.n[k] - antes[k]).toFixed(2); if (d) real[k] = d; }
  if (id === 'cama') { real = { sono: 28 }; }
  registrarUso(X, o.interesse, id); marcarDiaCuidado(X);
  const saturadas = NEC.filter(k => X.n[k] >= 99.9 || X.n[k] <= 0.1), erro = cerebro.aprender(o, real, saturadas);
  const baixa = Object.entries(antes).filter(([k]) => k !== 'disciplina' && k !== 'peso').sort((a, b) => a[1] - b[1])[0];
  ultimoEp = aprendiz.episodio(`obj_${baixa ? baixa[0] : 'livre'}`, `usa_${id}`, `${quem === 'xodo' ? 'ele escolheu' : 'o doug pediu'}: ${o.nome} ${JSON.stringify(real)}`, 'uso_programa', nosDoUso(o, real, quem === 'xodo' ? motivoAtual : 'pedido do doug', antes));
  if (!['carregador', 'banheira', 'cama'].includes(id)) { emocao.evento('brincar'); falar(FALAS_USO[id] || `Brinquei com ${o.nome}!`, 'feliz'); }
  registrar(X, `Usou ${o.nome} (${Object.entries(real).map(([k, v]) => k + ' ' + (v > 0 ? '+' : '') + v).join(', ') || 'nada'}). Erro do que ele esperava: ${erro}.`);
  $('#ultima').textContent = o.nome; renderLateral(); if (['objetos', 'cuidar', 'diario'].includes(abaAtual)) renderPainel();
}
function autonomo(dt) {
  if (visita||porta.indo||porta.transitando) return; // não usar móveis durante exploração ou travessia
  if (!X || !modelo || evoluindo || alimentando || X.dormindo || X.hibernando || X.estagio === 'ovo' || X.estagio === 'bebe' || passeando || alvo || chegada || (inter && inter.est.segurando)) return;
  tempoAuto -= dt * (fatorTempo >= 60 ? 6 : 1); if (tempoAuto > 0) return; tempoAuto = 9 + Math.random() * 9;
  const opcoes = [...quarto.objs.keys()].filter(id => quarto.objs.get(id)?.grupo.visible && !SEM_USO.has(id) && !(id === 'cama' && X.n.sono > 60) && !(id === 'carregador' && X.n.energia > 90) && !(id === 'banheira' && X.n.higiene > 85) && !(id === 'espelho' && false)).map(objetoDe).filter(Boolean);
  const esc = cerebro.escolher(opcoes, X.n); if (!esc) return;
  motivoAtual = esc.motivo === 'curiosidade' ? 'curiosidade' : 'o que mais ajuda agora';
  usarObjeto(esc.obj.id, 'xodo');
}
function removerSujeira(g) { const i = quarto.sujeiras.indexOf(g); if (i >= 0) { quarto.sujeiras.splice(i, 1); quarto.raiz.remove(g); } }
function aoSujeira(g) {
  if (!X || !X.cocos || !quarto.sujeiras.includes(g)) return; const r = limparUma(X); removerSujeira(g); voz.bipes('feliz'); emocao.evento('carinho_cabeca', 0.3);
  ultimoEp = aprendiz.episodio(`${X.estagio}_sujeira`, 'limpar_uma', 'limpou uma sujeira', 'douglas_feedback', regraCuidado('sujeira', 'limpar_uma', true));
  falar(r.texto, r.emocao); renderLateral();
}
function aoSoltarPet(zona, altura) {
  if (!X) return;
  if (zona && !SEM_USO.has(zona) && X.estagio !== 'ovo') { usarObjeto(zona, 'doug', true); return; }
  if (altura > 40) { falar(['Uiiii! Que altura!', 'Eita! Voando!', 'Wheee!'][Math.floor(Math.random() * 3)], 'surpreso'); X.n.alegria = Math.min(100, X.n.alegria + 2); registrarUso(X, 'esporte', 'mao'); }
}
function aoSoltarObjeto(id, zona, o) {
  if (id === 'sujeira') { if (zona === 'lixeira') { aoSujeira(o); falar('Direto na lixeira! Que organizado!', 'orgulhoso'); } return; }
  const m = meus.find(q => q.id === id); if (m) { m.x = o.x; m.z = o.z; m.y=o.grupo.position.y; salvarObjetos(); }
  if(comidasNoChao.has(id)){tentarComerItem(id);return;}
  if (X && !X.dormindo && X.estagio !== 'ovo' && Math.hypot(o.x - pos.x, o.z - pos.y) < 110) usarObjeto(id, 'doug');
}
function quebrarObjeto(info) {
  if (!info || info.quebrado) return; info.quebrado=true; info.durabilidade=0; info.grupo.visible=false;
  const pedacos=new THREE.Group(); for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(10+Math.random()*15,8+Math.random()*12,10+Math.random()*15),new THREE.MeshStandardMaterial({color:i%2?0x8f6a82:0xd9a7c0,roughness:.8}));m.position.set((Math.random()-.5)*55,5+Math.random()*15,(Math.random()-.5)*55);m.rotation.set(Math.random()*2,Math.random()*2,Math.random()*2);m.castShadow=true;pedacos.add(m);} pedacos.position.set(info.x,0,info.z);pedacos.userData.sujeira=true;pedacos.userData.quebradoDe=info.id;quarto.raiz.add(pedacos);quarto.sujeiras.push(pedacos);
  registrar(X, `${info.nome} quebrou e virou pedaços.`); falar(`${info.nome} quebrou! Agora precisa limpar os pedaços e comprar outro.`, 'assustado');
}
function aoImpactoObjeto(id, intensidade, origem) { const o=quarto.objs.get(id); if(!o||o.quebrado||intensidade<90)return; const dano=Math.max(1,Math.round((intensidade-70)/10));o.durabilidade=Math.max(0,(o.durabilidade??100)-dano);registrar(X,`${o.nome} bateu na ${origem}: integridade ${o.durabilidade}%.`);aprendiz.episodio('fisica_objeto',`impacto_${id}`,`${origem}, força ${Math.round(intensidade)}, dano ${dano}`,'uso_programa');if(!o.durabilidade)quebrarObjeto(o); }
function morteFisica(motivo) {
  MV6.cancelarInterrupcao(X);cancelarIdaV6();
  // 07/12 (regra do doug): morrer = reinício. Volta ao quarto, perde o que pegou no mundo (os itens voltam aos lugares), fica zonzo e precisa descansar. O aprendizado (grafo) CONTINUA e a morte vira erro para ele não repetir.
  if (visita) sairMundoStudio(true); else if (X.habitat) X.habitat.mundoAtual = null;
  const r = RJ.morrerEReiniciar(X, motivo, Date.now(), { minutos: RJ.duracaoDescanso(0, /ataque|monstro|criatura/i.test(motivo)) });
  const perdeu = Object.entries(r.perdidos).map(([i, n]) => `${n}× ${i}`).join(', ');
  registrar(X, `Morreu por ${motivo}. Voltou ao quarto${perdeu ? ', perdeu o que pegou no mundo (' + perdeu + ')' : ''} e precisa descansar ${r.minutos} min. O aprendizado continua.`);
  aprendiz.episodio('morte_reinicio', `morte_${String(motivo).slice(0, 30)}`, `morreu por ${motivo}: errou e precisa evitar isso`, 'uso_programa');
  pos.set(0, 0); alvo = null; chegada = null; quarto.raiz.visible = true; quarto.oculto = false; trocarModelo(); renderPainel(); salvarEstado();
  falar(`Ai… acordei zonzo no meu quarto. Preciso descansar ${r.minutos} min. Não vou repetir esse erro!`, 'sono');
}
function perfilAtualCorpo(){return perfilCorporal(FORMAS[X?.forma]?.corpo||FORMAS.capsula.corpo,X?.corpoEstilo);}
function locoDoCorpo(){return perfilAtualCorpo().loco;}
function sincronizarPecasAtivas(){const p=perfilAtualCorpo();return RJ.garantirPecas(X,p.loco,p.extras);}
function terrenoAqui() {      // sem dados de zona nos mundos do Studio ainda: o tema do mundo manda (proposta; refinar quando a Oficina gravar o piso por região)
  if (!visita) return 'liso'; const t = `${visita.mundo.nome} ${visita.mundo.categoria || ''}`.toLowerCase();
  const mapa = [[/lava|vulc/, 'lava'], [/gelo|gelad/, 'gelo'], [/neve/, 'neve'], [/lama|vala|pântano|brejo/, 'lama'], [/areia|deserto|duna/, 'areia'], [/escada|degrau|zigurate|templo/, 'degraus'], [/rampa|espiral|torre/, 'rampa'], [/ponte|suspens/, 'ponte'], [/canal|válvula|água|rio|lago/, 'agua_rasa'], [/pedra|caverna|túnel|cascalho|ruína|salto/, 'pedra'], [/jardim|bosque|floresta|vila|horta/, 'grama']];
  for (const [re, ter] of mapa) if (re.test(t)) return ter; return 'terra';
}
const PRECO_PECA = MV6.PRECOS;
function ondeEstou() { return visita ? visita.mundo.id : 'casa'; }
function tirarPonto(rotulo) { anelPontos = RJ.tirarCheckpoint(anelPontos, { cerebro: cerebro.exportar(), atencao: atencao.exportar(), emocao: emocao.exportar(), conversa: conversa.exportar() }, Date.now(), rotulo); api('/api/estado/gravar', { slot: 'xodo_pontos', estado: { anel: anelPontos } }).catch(() => {}); }
let trechosMovimentoV6 = new Map();
function apoioAtualV6(){
 if(!visita)return {terreno:'liso',friction:null,inclinacao:0};
 if(visita.mecanismos){const o=visita.mecanismos.objects.find(o=>o.id===visita.mecanismos.actor.ground);return o?{terreno:o.id==='plataforma'?'esteira_rolante':'liso',friction:Number.isFinite(o.friction)?o.friction:null,inclinacao:0}:null;}
 const m=visita.mundo,ids=new Set(candidatosColisao(visita.caixas,pos.x,pos.y,0).map(c=>c.id));
 // A lista é reduzida por identidade; a verificação de contato ainda usa geometria original.
 const pecas=[...ids].map(id=>visita.pecasPorId.get(id)).filter(Boolean);
 return SV.detectarApoio(pecas,pos.x,pos.y,visita.chaoY,m.metadados?.terrain?.base,ESC_STUDIO);
}
function tickRegras(min, agora) {
  const trechos=trechosMovimentoV6;trechosMovimentoV6=new Map();
  if (!X || PARAM.get('forma')) return;
  if (X.descanso && RJ.encerrarDescanso(X)) { falar('Já descansei. Tô melhor!', 'feliz'); registrar(X, 'Terminou o descanso depois da morte.'); }
  if (trechos.size > 0 && !MV6.emServico(X) && !X.dormindo && !X.hibernando && X.estagio !== 'ovo') {
    sincronizarPecasAtivas(); const antes = { ...X.desgaste.pecas };
    for(const q of trechos.values()){RJ.desgastarTrecho(X,{terreno:q.terreno,minutos:q.dt/60*fatorTempo,v:1,incl:q.incl/q.dt,carga:RJ.slotsUsados(X.inventarioComida)/Math.max(1,RJ.slotsDe(X.estagio)),nivel:nivelDesenvolvimento(),bateria:X.n.energia,pecasEmUso:RJ.pecasDoCorpo(locoDoCorpo())});SV.guardarObservacao(X,q);}
    for (const [pc, v] of Object.entries(X.desgaste.pecas)) { const e0 = RJ.estadoDaVida(antes[pc]), e1 = RJ.estadoDaVida(v); if (e0 !== e1 && ultimoAvisoPeca[pc] !== e1) { ultimoAvisoPeca[pc] = e1; registrar(X, `Peça ${pc}: ${e1}.`); falar(e1 === 'quebrada' ? `Minha peça "${pc}" quebrou! Preciso de conserto.` : `Minha peça "${pc}" está ${e1}.`, e1 === 'quebrada' ? 'triste' : 'neutro'); if (e1 === 'quebrada') alvo = null; } }
  }
  if (X.estagio !== 'ovo' && agora - ultimoPonto > RJ.CHECKPOINT_INTERVALO_MIN * 60000) { ultimoPonto = agora; tirarPonto('automático'); }
}
function feedbackDano(dano,restante) { const h=$('#danoHud'),c=$('#cena');if(!h||!c)return;h.textContent=`−${dano} VIDA · ${restante}%`;h.classList.remove('mostra');c.classList.remove('dano');void h.offsetWidth;h.classList.add('mostra');c.classList.add('dano');setTimeout(()=>c.classList.remove('dano'),320); }
function aoImpactoPet(intensidade, origem, altura=0) {
  if(!X||intensidade<320||altura<55)return;
  const dano=Math.min(40,Math.max(1,Math.round((intensidade-310)/13)));
  X.competencias.integridade=Math.max(0,X.competencias.integridade-dano);feedbackDano(dano,X.competencias.integridade);
  registrar(X,`Queda de ${Math.round(altura)} cm na ${origem}: -${dano} de vida física.`);aprendiz.episodio('risco_fisico','impacto_pet',`${origem}, altura ${Math.round(altura)}, força ${Math.round(intensidade)}, dano ${dano}`,'uso_programa');
  if(X.competencias.integridade<=0)setTimeout(()=>morteFisica(`impacto fatal na ${origem}`),900);else falar(`Ai! Perdi ${dano} de vida. Ainda tenho ${X.competencias.integridade}%.`, 'dor');renderLateral();salvarEstado();
}
function nomeDoPet() { return { nome: `${X.nome} (${FORMAS[X.forma].nome})`, desc: 'Clique para fazer carinho. Com a mãozinha dá para segurá-lo e soltá-lo onde quiser.' }; }

// objetos criados pelo doug: guardados à parte (slot "objetos")
function adicionarMeuObjeto(spec, novo = true) {
  const g = montarObjeto(spec), x = spec.x ?? (-150 + Math.random() * 300), z = spec.z ?? (40 + Math.random() * 120); spec.x = x; spec.z = z;
  const colocado=quarto.adicionar(spec.id, g, x, z, Math.max(30, g.userData.raio || 40), { nome: spec.nome, desc: 'Objeto criado por você. Ele não sabe o que faz: aprende brincando.', movel: true }); if(Number.isFinite(spec.y)) colocado.grupo.position.y=spec.y;
  if (novo) {
    meus.push(spec); X.criados = (X.criados || 0) + 1; registrar(X, `O doug criou um objeto novo: ${spec.nome}.`); salvarObjetos();
    const o = comoObjeto(spec), p = cerebro.prever(o), top = Object.entries(p).sort((a, b) => b[1] - a[1])[0];
    aprendiz.episodio('objeto_novo', `cria_${spec.tipo}`, `${spec.nome} (${spec.tipo})`, 'douglas_feedback');
    falar(`Que objeto novo! Acho que vai me dar ${nomeNec[top[0]]}… vou testar!`, 'curioso');
  }
}
function removerMeuObjeto(id) { const o = quarto.objs.get(id); if (o) { quarto.raiz.remove(o.grupo); quarto.objs.delete(id); } meus = meus.filter(q => q.id !== id); salvarObjetos(); }
async function salvarObjetos() { try { await api('/api/estado/gravar', { slot: 'objetos', estado: { versao: 1, itens: meus } }); } catch (e) { /* sem servidor: o quarto continua, só não grava */ } }
async function carregarObjetos() {
  let lista = []; try { lista = ((await api('/api/estado/ler', { slot: 'objetos' })).estado || {}).itens || []; } catch (e) {}
  for (const spec of lista.slice(0, 60)) { try { meus.push(spec); adicionarMeuObjeto(spec, false); } catch (err) { meus = meus.filter(q => q !== spec); } }
}

let cardCat = 'robo', cardBusca = '';
function desenharCardapio() {
  const cats = $('#cardCats'), grade = $('#cardGrade'); if (!cats || !grade) return;
  cats.innerHTML = [['robo', '🤖 De robô'], ...Object.entries(CATEGORIAS).map(([k, c]) => [k, `${c.emoji} ${c.nome}`])].map(([k, n]) => `<span class="chip ${!cardBusca && cardCat === k ? 'on' : ''}" data-cat="${k}">${esc(n)}</span>`).join('');
  const t = cardBusca.toLowerCase(), disponiveis = COMIDAS.filter(c => (X.inventarioComida?.[c.id] || 0) > 0), lista = cardBusca ? disponiveis.filter(c => (c.nome + ' ' + (c.nomeRobo || '')).toLowerCase().includes(t)) : disponiveis.filter(c => c.categoria === cardCat);
  grade.innerHTML = (lista.slice(0, 60).map(c => `<button class="cap" data-comida="${esc(c.id)}">${c.emoji} ${esc(c.nomeRobo || c.nome)} <b>×${X.inventarioComida[c.id]}</b><small>${esc(c.nome)} · ${esc(Object.entries(c.efeito).map(([k, v]) => k + ' ' + (v > 0 ? '+' : '') + v).join(', '))}</small></button>`).join('')) || '<div class="dica">Inventário vazio nesta categoria. A comida é conquistada nos desafios dos mundos.</div>';
  cats.querySelectorAll('[data-cat]').forEach(ch => ch.onclick = () => { cardCat = ch.dataset.cat; cardBusca = ''; const b = $('#cardBusca'); if (b) b.value = ''; desenharCardapio(); });
  grade.querySelectorAll('[data-comida]').forEach(b => b.onclick = () => comerCardapio(b.dataset.comida));
}
// cardápio: cada comida tem efeito próprio e soma no interesse que abre evoluções (ideia estudada no Nanomon, versão 3D do XODÓ)
const ARTE_COMIDA={bateria:'./assets/comida_bateria.png',torta:'./assets/comida_torta_brocolis.png',peixinho:'./assets/comida_peixe_lata.png'};
function objetoComida(id,comida){const g=new THREE.Group(),tex=new THREE.TextureLoader().load(ARTE_COMIDA[id]||ARTE_COMIDA.bateria);tex.colorSpace=THREE.SRGBColorSpace;const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}),s=new THREE.Sprite(mat);s.scale.set(68,52,1);s.position.y=27;g.add(s);const pts=new Float32Array(180);for(let i=0;i<pts.length;i+=3){pts[i]=(Math.random()-.5)*42;pts[i+1]=8+Math.random()*42;pts[i+2]=(Math.random()-.5)*18;}const pm=new THREE.PointsMaterial({color:id==='peixinho'?0x78ddff:id==='torta'?0x9cff72:0xff91cf,size:3.5,transparent:true,opacity:0,depthWrite:false}),poeira=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pts,3)),pm);g.add(poeira);const estacao=quarto.objs.get('carregador'),x=X.estagio==='ovo'?-95:(estacao?.x??pos.x+80),z=X.estagio==='ovo'?55:(estacao?.z+70??pos.y+55),oid='comida_colocada_'+Date.now();const info=quarto.adicionar(oid,g,x,z,30,{nome:comida.nomeRobo||comida.nome,desc:'Comida física: pegue com a mão e solte onde quiser.',movel:true,reqNivel:0});const item={oid,g,s,poeira,info,id,comida};comidasNoChao.set(oid,item);return item;}
function animarConsumo(item,r,antes){return new Promise(resolve=>{const inicio=performance.now(),dur=2100,J=modelo.userData.J;animarComer();const quadro=agora=>{const t=Math.min(1,(agora-inicio)/dur),mordidas=Math.floor(t*7)/7,resto=1-mordidas;item.s.scale.set(68*Math.max(.02,resto),52*Math.max(.02,resto),1);item.s.material.opacity=Math.max(0,1-t*1.12);item.s.position.y=27+Math.sin(t*Math.PI*14)*2;item.poeira.material.opacity=Math.sin(Math.PI*t)*.9;item.poeira.position.y=t*42;item.poeira.rotation.y=t*4;for(const [k,v] of Object.entries(r.real))X.n[k]=Math.max(0,Math.min(100,antes[k]+v*t));if(J.tronco)J.tronco.rotation.x=Math.sin(t*Math.PI*14)*.12;if(Math.floor(t*20)!==Math.floor((t-.02)*20))renderLateral();if(t<1)requestAnimationFrame(quadro);else{if(J.tronco)J.tronco.rotation.x=0;quarto.raiz.remove(item.g);quarto.objs.delete(item.oid);if(X.estagio==='ovo'){inter?.modo('tocar');document.querySelectorAll('#ferramentas [data-modo]').forEach(b=>b.classList.toggle('on',b.dataset.modo==='tocar'));}resolve();}};requestAnimationFrame(quadro);});}
async function concluirComida(id,item) { const antes={...X.n},r=comer(X,id);if(!r.ok){alimentando=false;falar(r.texto,'nojo');return;}if(SAVE_V7)consumoV7=true;X.inventarioComida[id]=Math.max(0,(X.inventarioComida[id]||0)-1);for(const k of Object.keys(r.real))X.n[k]=antes[k];tocar(somDaComida(r.comida.categoria))||voz.bipes('feliz');emocao.evento('comida');await animarConsumo(item,r,antes);comidasNoChao.delete(item.oid);registrarComida(X,id);registrarUso(X,r.comida.interesse,'comida_'+id);if(X.estagio==='ovo'){X.inicio||={passo:0};X.inicio.alimentou=true;X.inicio.passo=X.inicio.acariciou?2:1;X.minutosEstagio=Math.max(X.minutosEstagio,DURACAO_MIN.ovo*(X.inicio.acariciou?1:.5));}marcarDiaCuidado(X);ultimoEp=aprendiz.episodio(`${X.estagio}_comida`,`come_${id}`,`comeu ${r.comida.nome} ${JSON.stringify(r.real)}`,'uso_programa',[{nome:`regra_comida_${id}`,tipo:'regra',camada:'regras',texto:`Regra medida: ${r.comida.nome} muda ${JSON.stringify(r.real)}; soma 1 ponto em ${r.comida.interesse}.`}]);falar(r.texto,'feliz');registrar(X,`Comeu ${r.comida.nomeRobo||r.comida.nome}.`);alimentando=false;consumoV7=false;renderLateral();renderPainel();salvarEstado();}
function tentarComerItem(oid){const item=comidasNoChao.get(oid);if(!item||alimentando)return false;if(X.n.energia>75){falar('Não estou com fome. Vou deixar a comida aqui.', 'neutro');return false;}// Uma cápsula não possui locomoção: aguarda a bateria ao alcance em vez de criar uma rota que nunca termina.
if(SAVE_V7&&X.estagio==='ovo'){
  if(Math.hypot(item.info.x-pos.x,item.info.z-pos.y)>135){falar('Aproxime a bateria da cápsula antes de oferecer.','curioso');return false;}
  alimentando=true;renderPainel();concluirComida(item.id,item);return true;
}
alimentando=true;falar('Estou com fome… vou até a comida!', 'animado');irAte(oid,()=>concluirComida(item.id,item));return true;}
function comerCardapio(id) {
  if (!X || evoluindo || alimentando) return false;
  const reservadas=[...comidasNoChao.values()].filter(i=>i.id===id).length;
  if ((X.inventarioComida?.[id] || 0) <= reservadas) { falar('Todas as unidades dessa comida já estão colocadas no quarto.', 'neutro'); return false; }
  const comida=COMIDAS.find(c=>c.id===id);if(!comida)return false;objetoComida(id,comida);$('#bolsaGaveta').classList.add('oculto');inter?.modo('mao');document.querySelectorAll('#ferramentas [data-modo]').forEach(b=>b.classList.toggle('on',b.dataset.modo==='mao'));falar(`A comida está no quarto. Pegue e solte onde você quiser.`, 'curioso');return true;
}
function adicionarComidaInventario(comida, quantidade=1) { const id=typeof comida==='string'?comida:comida?.id; if(!id)return; X.inventarioComida ||= {}; const g=RJ.guardarNaBolsa(X.inventarioComida,X.estagio,id,quantidade); X.inventarioComida=g.inv; if(g.guardou&&(visita||X.habitat?.mundoAtual))RJ.itemColetadoNoMundo(X,id,g.guardou); if(g.guardou)registrar(X, `Guardou ${g.guardou}× ${comida?.nome||id} no inventário.`); if(g.sobrou){registrar(X,`Bolsa cheia: ${g.sobrou}× ${comida?.nome||id} ficou de fora.`);falar(`Minha bolsa está cheia (${RJ.slotsDe(X.estagio)} espaços). Levo na mão ou jogo no carrinho!`,'neutro');} }
function renderBolsa() { if(!X)return;const itens=COMIDAS.filter(c=>(X.inventarioComida?.[c.id]||0)>0),total=itens.reduce((s,c)=>s+X.inventarioComida[c.id],0);$('#bolsaQtd').textContent=total;$('#bolsaItens').innerHTML=itens.map(c=>`<div class="bolsa-item"><span>${c.emoji} ${esc(c.nomeRobo||c.nome)} <b>×${X.inventarioComida[c.id]}</b></span><button data-bolsa-comer="${esc(c.id)}">colocar</button></div>`).join('')||'<div class="dica">A bolsa está vazia. Consiga comida nos mundos.</div>';$('#bolsaItens').insertAdjacentHTML('afterbegin',`<div class="dica">Espaços: ${RJ.slotsUsados(X.inventarioComida)}/${RJ.slotsDe(X.estagio)}${X.carrinho?.construido?` · carrinho em ${esc(X.carrinho.onde)}`:''}. Ele só come se encostar na comida: coloque no chão e ele vai até lá.</div>`);$('#bolsaItens').querySelectorAll('[data-bolsa-comer]').forEach(b=>b.onclick=()=>{comerCardapio(b.dataset.bolsaComer);renderBolsa();});}
// ------------------------------------------------------------ achados e passeio (doug 01/12: no Nanomon o item some se você não clicar a tempo; aqui ele percebe e aprende)
let tempoAchado = 45;
const espera = ms => new Promise(r => setTimeout(r, ms));
function spriteDe(emoji) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '84px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(46, 46, 1); s.position.y = 34; return s;
}
function surgirAchado(comida, onde) {
  if (!X || achados.length >= 4) return null;
  const id = 'achado_' + Date.now().toString(36) + achados.length, g = new THREE.Group(); g.add(spriteDe(comida.emoji));
  const anel = new THREE.Mesh(new THREE.RingGeometry(16, 20, 28), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.8, side: THREE.DoubleSide, toneMapped: false })); anel.rotation.x = -Math.PI / 2; anel.position.y = 1.5; g.add(anel);
  const p = onde || { x: (Math.random() - 0.5) * 520, z: -120 + Math.random() * 280 };
  quarto.adicionar(id, g, Math.max(SALA.xmin, Math.min(SALA.xmax, p.x)), Math.max(SALA.zmin, Math.min(SALA.zmax, p.z)), 48, { nome: 'Achado: ' + (comida.nomeRobo || comida.nome), desc: `${comida.nome}. Foi encontrado! Clique rápido para pegar (ou veja se o Xodó percebe sozinho). Se ninguém pegar, some.`, movel: false });
  const agora = performance.now(), it = { id, comida, g, anel, t0: agora, decidido: false, ignorado: false, p: null, notarEm: agora + 1200 + Math.random() * 2500, vida: 30000 };
  achados.push(it); tocar('plim') || voz.bipes('curioso'); registrar(X, `Apareceu um achado: ${comida.nomeRobo || comida.nome}.`); $('#ultima').textContent = 'achado!'; return it;
}
function removerAchado(it) { quarto.raiz.remove(it.g); quarto.objs.delete(it.id); achados = achados.filter(q => q !== it); }
function pegarAchado(id, quem) {
  const it = achados.find(q => q.id === id); if (!it || !X) return;
  if (X.estagio === 'ovo' || X.dormindo || X.hibernando) { falar('Zzz… agora não dá.', 'sono'); return; }
  const nivel = { ...X.n }, valor = utilidade(it.comida, nivel), p = it.p ?? atencao.prob(it.comida, nivel);
  adicionarComidaInventario(it.comida, 1);
  if (quem === 'doug') atencao.pegou++;
  const erro = atencao.aprender(it.comida, nivel, Math.max(0.2, valor));
  ultimoEp = aprendiz.episodio(`achado_${quem}`, `pega_${it.comida.categoria}`, `${quem === 'xodo' ? 'foi buscar sozinho' : 'o doug pegou'}: ${it.comida.nomeRobo || it.comida.nome} (valia ${valor.toFixed(2)})`, 'uso_programa', nosDoAchado(it.comida, p, true, valor, nivel));
  removerAchado(it); falar(quem === 'xodo' ? 'Achei sozinho!' : 'Valeu por pegar!', 'orgulhoso'); registrar(X, `Pegou o achado ${it.comida.nomeRobo || it.comida.nome} (${quem}). Erro da atenção: ${erro}.`);
}
function atencaoAchados(agora, dt) {
  if (!X || !achados.length) return;
  for (const it of [...achados]) {
    const idade = agora - it.t0, s = it.g.children[0], resto = it.vida - idade;
    s.position.y = 34 + Math.sin(agora / 300 + it.t0) * 4; it.anel.material.opacity = 0.5 + 0.3 * Math.sin(agora / 250); s.material.opacity = resto < 5000 ? Math.max(0.15, resto / 5000) : 1;
    const livre = !X.dormindo && !X.hibernando && X.estagio !== 'ovo' && X.estagio !== 'bebe' && !alvo && !chegada && !passeando && !(inter && inter.est.segurando);
    if (!it.decidido && agora >= it.notarEm && livre) {
      const d = atencao.decidir(it.comida, X.n); it.decidido = true; it.p = d.p;
      if (d.vai) { falar('Opa, o que é aquilo?', 'curioso'); irAte(it.id, () => pegarAchado(it.id, 'xodo')); } else { it.ignorado = true; expr('desconfiado', 1.5); }
    }
    if (idade > it.vida && !(chegada && alvo)) {                // ninguém pegou: some. Se ele viu e ignorou, aprende com o que perdeu
      if (it.decidido && it.ignorado) {
        const nivel = { ...X.n }, valor = utilidade(it.comida, nivel); atencao.aprender(it.comida, nivel, valor);
        aprendiz.episodio('achado_perdido', `ignora_${it.comida.categoria}`, `ignorou ${it.comida.nomeRobo || it.comida.nome} (valia ${valor.toFixed(2)})`, 'uso_programa', nosDoAchado(it.comida, it.p ?? 0.3, false, valor, nivel));
        registrar(X, `Ignorou o achado ${it.comida.nomeRobo || it.comida.nome} (valia ${valor.toFixed(2)}); ajustou a atenção.`);
      }
      removerAchado(it);
    }
  }
}

// ---- batalha em 3D: golpes que voam entre os dois (desenhos próprios, inspirados em Fireball/Slash/shuriken do arquivo do Nanomon, sem copiar)
async function animarLuta(nome, emojiArea, venceu) {
  if (!modelo) return; const J = modelo.userData.J, selv = spriteDe(emojiArea || '👾'); selv.scale.set(60, 60, 1); const g = new THREE.Group(); g.add(selv); g.position.set(pos.x + 150, 0, pos.y); cena.add(g);
  const golpes = ['🔥', '✨', '💥', '🗡️', '⭐', '💫'];
  for (let i = 0; i < 6; i++) {
    const vai = i % 2 === 0, proj = spriteDe(golpes[i % golpes.length]); proj.scale.set(34, 34, 1); const dono = new THREE.Group(); dono.add(proj); const x0 = vai ? pos.x + 20 : pos.x + 140; dono.position.set(x0, 0, pos.y); cena.add(dono);
    tocar(vai ? 'golpe' : 'chiado'); for (let k = 0; k <= 10; k++) { dono.position.x = x0 + (vai ? 1 : -1) * k * 12; await espera(22); }
    cena.remove(dono); if (J.tronco) J.tronco.rotation.z = vai ? 0 : (i % 4 ? 0.25 : -0.25); selv.position.x = vai ? (i % 4 ? 8 : -8) : 0; await espera(90);
  }
  if (J.tronco) J.tronco.rotation.z = 0; if (venceu) for (let k = 0; k < 8; k++) { selv.material.opacity = 1 - k / 8; selv.position.y = 34 + k * 5; await espera(40); }
  tocar(venceu ? 'vitoria' : 'derrota'); cena.remove(g);
}
// ---- pesca (mini-jogo da barrinha), masmorra e guarda-roupa
let pescaAnima = null;
function finalizarPesca(pos0) {
  X.n.energia = Math.max(0, X.n.energia - 4); const r = resultadoPesca(pos0, X.atrib.agil, COMIDAS); registrarUso(X, 'esporte', 'pesca');
  if (r.tipo === 'peixe') { tocar('splash'); adicionarComidaInventario(r.comida, 1); } else if (r.tipo === 'roupa') { ganharRoupa(X, r.roupa.id); tocar('roupa'); } else tocar(r.tipo === 'bota' ? 'derrota' : 'chiado');
  ultimoEp = aprendiz.episodio('pesca', `pesca_${r.tipo}`, r.texto, 'uso_programa', [{ nome: `regra_pesca_${r.tipo}`, tipo: 'regra', camada: 'regras', texto: `Regra medida: parar a barra em ${Math.round(pos0)}% com agilidade ${Math.round(X.atrib.agil)} deu "${r.tipo}".` }]);
  registrar(X, r.texto); falar(r.texto, r.tipo === 'nada' ? 'triste' : 'feliz'); renderLateral(); const m = $('#msgMundo'); if (m) m.textContent = r.texto;
}
async function entrarMasmorra() {
  if (!X || passeando || evoluindo) return; if (X.dormindo) return falar('Zzz…', 'sono');
  const r = rodarMasmorra(X, COMIDAS, 3); if (!r.ok) return falar(r.texto, 'triste');
  passeando = true; alvo = null; chegada = null; falar('Entrando na masmorra!', 'determinado'); tocar('fisgada'); if (modelo) modelo.visible = false; await espera(fatorTempo >= 60 ? 1200 : 5000);
  if (modelo) modelo.visible = true; pos.set(0, 60);
  const lutou = r.log.some(l => l.includes('venceu') || l.includes('forte demais')); if (lutou) await animarLuta('Monstro da masmorra', '👹', !r.log.some(l => l.includes('forte demais')));
  for (const k of Object.keys(r.ganhos.atrib)) X.atrib[k] = Math.min(999, +(X.atrib[k] + r.ganhos.atrib[k]).toFixed(2));
  r.ganhos.comidas.forEach(c => adicionarComidaInventario(c, 1)); for (const ro of r.ganhos.roupas) if (ganharRoupa(X, ro.id).ok) tocar('roupa');
  registrarUso(X, 'esporte', 'masmorra'); marcarDiaCuidado(X); registrar(X, r.texto + ' ' + r.log.join(' '));
  ultimoEp = aprendiz.episodio(`${X.estagio}_masmorra`, r.venceu ? 'masmorra_vitoria' : 'masmorra_volta', r.texto, 'uso_programa', [{ nome: `regra_masmorra_${r.venceu ? 'vitoria' : 'volta'}`, tipo: 'regra', camada: 'regras', texto: `Regra medida: ${r.texto} Poder usado: força+agilidade+vida+disciplina+saúde. ${r.log.join(' ')}` }]);
  falar(r.texto, r.venceu ? 'orgulhoso' : 'triste'); const lg = $('#logMasmorra'); if (lg) lg.textContent = r.log.join('\n'); passeando = false; renderLateral();
}
let estacaoMuseuSelecionada=null;
function contextoMuseu(){return {mundoId:visita?.mundo.id,presentes:(visita?.mundo.metadados?.stations||[]).map(e=>e.id),nivel:nivelDesenvolvimento(),x:pos.x/ESC_STUDIO,z:pos.y/ESC_STUDIO};}
function abrirMuseu(){
 if(!X||X.estagio==='ovo'||visita||porta.transitando)return;
 atravessar({id:MU.MUSEU,nome:'Museu Vivo V6',obj:MU.mundoMuseu(X.museuV6,nivelDesenvolvimento()),preco:0});
}
function rotaMuseu(x,z,final){
 const v=visita;if(v?.mundo.id!==MU.MUSEU)return false;
 const pts=[[0,pos.y],[0,z],[x,z]],livre=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/10));for(let i=0;i<=n;i++){const t=i/n;if(bloqueia(v.caixas,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,v.chaoY))return false;}return true;};
 let anterior=[pos.x,pos.y];for(const p of pts){if(!livre(anterior,p))return false;anterior=p;}
 const proximo=()=>{if(visita!==v)return;const p=pts.shift();if(!p){final();return;}alvo=new THREE.Vector2(...p);chegada=proximo;};proximo();return true;
}
let autoMuseuEm=0;
function executarExperienciaMuseu(e,acao,auto=false){
 const r=MU.experiencia(X,e.id,acao,contextoMuseu());if(!r.ok)return false;
 FL.resultado(visita?.fluxo,'experimento',true,true);AV.observar(X,e.id,acao,r.medida);
 const msg=e.nome+': '+e.acoes[acao]+' → '+r.medida+' '+r.unidade;registrar(X,msg);aprendiz.episodio('museu_experiencia','museu_'+e.id,msg,auto?'uso_programa':'douglas_feedback');salvarEstado();return true;
}
function executarHipoteseMuseu(e,acao,auto=false){
 const r=MU.inferir(X,e.id,acao,contextoMuseu());if(!r.ok)return false;
 FL.resultado(visita?.fluxo,'hipotese',r.acerto,true);AV.feedback(X,e.id,acao,r.acerto);const msg=e.nome+': hipótese '+(r.acerto?'confirmada':'rejeitada');registrar(X,msg);aprendiz.episodio('museu_hipotese','museu_'+e.id,msg,auto?'uso_programa':'douglas_feedback');
 if(r.novo)X.competencias.inteligencia=Math.min(100,(X.competencias.inteligencia||0)+1);falar(msg,r.acerto?'feliz':'curioso');salvarEstado();return true;
}
function autoMuseu(agora){
 if(visita?.mundo.id!==MU.MUSEU||!X.aprendizadoV6?.auto||X.dormindo||X.hibernando||X.n.energia<20||RJ.descansando(X)||evoluindo||passeando||porta.indo||porta.transitando||alvo||chegada||inter?.est.segurando||agora<autoMuseuEm)return;
 autoMuseuEm=agora+3500;const c=contextoMuseu(),e=MU.liberadas(X.museuV6,c.nivel).find(e=>c.presentes.includes(e.id)&&!X.museuV6?.registros?.[e.id]?.concluido);if(!e)return;
 if(!MU.emEstacaoMuseu(e,c)){if(!rotaMuseu(e.x*ESC_STUDIO,e.z*ESC_STUDIO,()=>{if(abaAtual==='mundo')renderPainel();})){X.aprendizadoV6.auto=false;falar('Não confirmei a rota; pausei a pesquisa.','curioso');salvarEstado();}return;}
 const d=AV.proximaAcao(X.aprendizadoV6,e.id);
 if(d.tipo==='incerto'){X.aprendizadoV6.auto=false;falar('Resultados inconclusivos; preciso de orientação.','curioso');salvarEstado();}
 else if(d.tipo==='experimento')executarExperienciaMuseu(e,d.acao,true);else executarHipoteseMuseu(e,d.acao,true);
 if(abaAtual==='mundo')renderPainel();
}
function painelMuseu(p){
 const c=contextoMuseu(),estado=MU.estadoMuseu(X.museuV6),abertas=MU.liberadas(estado,c.nivel),presentes=abertas.filter(e=>c.presentes.includes(e.id));
 if(!presentes.some(e=>e.id===estacaoMuseuSelecionada))estacaoMuseuSelecionada=presentes[0]?.id;
 const e=presentes.find(e=>e.id===estacaoMuseuSelecionada),q=e&&estado.registros[e.id],perto=MU.emEstacaoMuseu(e,c),ensaios=q?.ensaios||[0,0];
 p.innerHTML='<h3>Museu Vivo V6</h3><div class="dica">Experimentos didáticos: observe os dois resultados, formule uma hipótese e teste. As novas estações são construídas na próxima visita. Volta gratuita.</div><div class="grade">'+MU.ESTACOES.map(i=>'<button class="cap" data-museu="'+i.id+'" '+(c.presentes.includes(i.id)?'':'disabled')+'>'+esc(i.nome)+'<small>'+(estado.registros[i.id]?.concluido?'Explorada':c.presentes.includes(i.id)?'Disponível':'Nível '+i.n+' e experiência anterior')+'</small></button>').join('')+'</div>';
 if(e)p.insertAdjacentHTML('beforeend','<h3>'+esc(e.nome)+'</h3><p>'+esc(e.pergunta)+'</p><button class="btn" id="museuIr">Ir até a estação</button><div class="dica">'+(perto?'Ao alcance':'Aproxime-se para experimentar')+'</div><div class="linha">'+e.acoes.map((t,i)=>'<button class="btn s" data-experiencia="'+i+'" '+(perto?'':'disabled')+'>'+esc(t)+'</button>').join('')+'</div><div class="dica">'+e.acoes.map((t,i)=>esc(t)+': '+(ensaios[i]?e.medidas[i]+' '+esc(e.unidade)+' ('+ensaios[i]+' ensaios)':'não observado')).join('<br>')+'</div><h3>Qual condição produz a maior medida?</h3><div class="linha">'+e.acoes.map((t,i)=>'<button class="btn s" data-hipotese="'+i+'" '+(perto&&ensaios.every(n=>n>0)?'':'disabled')+'>'+esc(t)+'</button>').join('')+'</div><div class="dica">Acertos: '+(q?.acertos||0)+' · erros: '+(q?.erros||0)+'</div>');
 p.insertAdjacentHTML('beforeend','<div class="linha"><button class="btn s" id="museuAuto">'+(X.aprendizadoV6?.auto?'Pausar pesquisa autônoma':'Ativar pesquisa autônoma')+'</button><button class="btn s" id="museuVoltar">Voltar pela porta</button></div><div class="dica">A autonomia observa amostras, compara médias e pausa por energia baixa ou resultado inconclusivo. Estações novas na próxima visita.</div>');
 const mem=e&&X.aprendizadoV6?.observacoes?.[e.id];if(mem)p.insertAdjacentHTML('beforeend','<div class="dica">Memória observacional: '+mem.amostras.map((a,i)=>esc(e.acoes[i])+': '+a.n+' amostras'+(a.n?' · média '+a.media.toFixed(3):'')).join(' | ')+'</div>');
 p.querySelector('#museuAuto').onclick=()=>{X.aprendizadoV6=AV.estadoAprendizado(X.aprendizadoV6);X.aprendizadoV6.auto=!X.aprendizadoV6.auto;salvarEstado();renderPainel();};
 p.querySelectorAll('[data-museu]').forEach(b=>b.onclick=()=>{estacaoMuseuSelecionada=b.dataset.museu;painelMuseu(p)});
 const ir=p.querySelector('#museuIr');if(ir&&e)ir.onclick=()=>{if(porta.indo||porta.transitando)return;if(!rotaMuseu(e.x*ESC_STUDIO,e.z*ESC_STUDIO,()=>{if(abaAtual==='mundo')renderPainel();}))falar('Rota não confirmada.','curioso');};
 const pronto=()=>!X.dormindo&&!X.hibernando&&!RJ.descansando(X)&&!porta.indo&&!porta.transitando;
 p.querySelectorAll('[data-experiencia]').forEach(b=>b.onclick=()=>{if(pronto()){executarExperienciaMuseu(e,+b.dataset.experiencia);renderPainel();}});
 p.querySelectorAll('[data-hipotese]').forEach(b=>b.onclick=()=>{if(pronto()){executarHipoteseMuseu(e,+b.dataset.hipotese);renderPainel();}});
 p.querySelector('#museuVoltar').onclick=voltarPelaPorta;
}
function abrirLabFisica(){
 if(!X||visita||porta.transitando||nivelDesenvolvimento()<9)return;
 if(!FV.perfil(locoDoCorpo())){falar('O laboratório piloto aceita pernas, rodas e esteiras.','neutro');return;}
 atravessar({id:FV.LAB,nome:'Laboratório de física vertical',obj:FV.mundoLaboratorio(),preco:0});
}
function rotaLab(x,z,final){
 const v=visita;if(v?.mundo.id!==FV.LAB)return false;
 const pts=[[pos.x,0],[x,0],[x,z]];
 const proximo=()=>{if(visita!==v)return;const p=pts.shift();if(!p){final?.();return;}alvo=new THREE.Vector2(...p);chegada=proximo;};proximo();return true;
}
function painelLab(p){
 const pf=FV.perfil(locoDoCorpo());
 p.innerHTML='<h3>Laboratório de física vertical V6</h3><div class="dica">Piloto de apoio, rampa e degrau: sem queda livre ou voo. Cada locomoção tem limites provisórios. Rodas não devem subir o degrau que pernas e esteiras conseguem vencer.</div><p>Altura atual: '+(visita.chaoY/ESC_STUDIO).toFixed(2)+' u · corpo '+esc(locoDoCorpo())+'</p><div class="linha"><button class="btn" data-lab="4">Subir ao patamar</button><button class="btn" data-lab="7">Testar degrau</button><button class="btn s" data-lab="-5">Descer ao piso</button><button class="btn s" id="labVoltar">Voltar pela porta</button></div><div class="dica">Limite de degrau: '+(pf?pf.subida/ESC_STUDIO:'incompatível')+' u.</div>';
 p.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{if(!porta.indo&&!porta.transitando)rotaLab(+b.dataset.lab*ESC_STUDIO,0,()=>{if(abaAtual==='mundo')renderPainel();});});p.querySelector('#labVoltar').onclick=voltarPelaPorta;
}
function abrirLabMecanismos(){
 if(!X||visita||porta.transitando||nivelDesenvolvimento()<9)return;
 if(!FV.perfil(locoDoCorpo())){falar('O laboratório aceita pernas, rodas e esteiras.','neutro');return;}
 atravessar({id:ME.LAB,nome:'Laboratório de mecanismos móveis',obj:ME.mundoMecanismos(),preco:0});
}
function painelMecanismos(p){
 const s=visita.mecanismos;
 p.innerHTML='<h3>Laboratório de mecanismos móveis</h3><div class="dica">Plataforma por embarque: aproximação física, transporte automático, desembarque e retorno sem atravessar obstáculos. Motor do Studio integrado neste piloto.</div><p>Estado: '+(s.actor.ground===ME.ID?'Embarcado':'No solo')+'</p><div class="linha"><button class="btn" id="meEmbarcar">Embarcar</button><button class="btn" id="meSair">Desembarcar ao lado</button><button class="btn s" id="meVoltar">Voltar pela porta</button></div>';
 const mover=(x,z)=>{if(porta.indo||porta.transitando)return;visita.querEmbarcar=false;alvo=new THREE.Vector2(x*ESC_STUDIO,z*ESC_STUDIO);chegada=()=>{if(abaAtual==='mundo')renderPainel();};};
 p.querySelector('#meEmbarcar').onclick=()=>{if(porta.indo||porta.transitando||ME.embarcou(s))return;const o=ME.alvoEmbarque(s);if(o){mover(o.x,o.z);visita.querEmbarcar=true;}};
 p.querySelector('#meSair').onclick=()=>mover(s.actor.x,-3);
 p.querySelector('#meVoltar').onclick=voltarPelaPorta;
}
function painelMundo(p) {
  if(visita?.mundo.id===ME.LAB){painelMecanismos(p);return;}
  if(visita?.mundo.id===FV.LAB){painelLab(p);return;}
  if(visita?.mundo.id===MU.MUSEU){painelMuseu(p);return;}
  if (pescaAnima) { cancelAnimationFrame(pescaAnima); pescaAnima = null; }
  const mundo = gerarMundo(), dia = mundo.dia, pct = percentualDoMundo(X, mundo), aqui = X.mundo && X.mundo.dia === dia ? X.mundo.pos : 12, z = zonaDaPesca(X.atrib.agil);
  const cel = mundo.celulas.map(c => { const A = AREAS[c.tipo], ex = exploradoDe(X, dia, c.i); return `<button class="cel ${c.i === aqui ? 'aqui' : ''}" data-cel="${c.i}" title="${esc(A.nome)} · ameaça ${c.ameaca} · ${esc(c.clima)}"><b>${A.emoji}</b><small>${ex}%</small><i>${'⚠'.repeat(c.ameaca)}</i></button>`; }).join('');
  p.innerHTML = `<h3>Mundo de hoje (${esc(dia)})</h3><div class="dica">O mapa muda todo dia e é igual para todo mundo no mesmo dia. A porta já funciona desde o começo. Explorar gasta bateria, traz comida e também pode revelar remédios, livros e peças. Só dá para ir a lugares vizinhos do que está marcado. Explorado hoje: ${pct}%.</div>
    <div class="mapa" style="grid-template-columns:repeat(${LADO},1fr)">${cel}</div><div class="dica" id="msgMundo"></div>
    <h3>Pesca</h3><div class="dica">Pare a barrinha na faixa verde (a faixa cresce com a agilidade). Os peixes aparecem no quarto para ele comer; às vezes vem uma peça de roupa… ou uma bota velha.</div>
    <div class="forca" style="background:linear-gradient(90deg,#3a2a40 ${z.ini}%,#2fbf6a ${z.ini}%,#2fbf6a ${z.fim}%,#3a2a40 ${z.fim}%)"><i id="cursorPesca" style="left:0"></i></div><div class="linha"><button class="btn" id="bPesca">🎣 Pescar / Puxar</button></div>
    <h3>Masmorra</h3><div class="dica">3 andares com monstros, baús e armadilhas. A luta usa Força, Agilidade, Vida, disciplina e saúde. Dá comida, peças de roupa e atributos.</div><div class="linha"><button class="btn" id="bMasmorra">🏰 Entrar na masmorra</button></div><div class="log" id="logMasmorra"></div>`;
  p.querySelectorAll('[data-cel]').forEach(b => b.onclick = () => {
    const r = explorarCelula(X, mundo, +b.dataset.cel); const m = $('#msgMundo');
    if (!r.ok) { if (m) m.textContent = r.texto; falar(r.texto, 'triste'); return; }
    if (m) m.textContent = `${AREAS[r.area].nome}: +${r.ganho}% (agora ${r.total}%), gastou ${r.custo} de bateria.`; passear(r.area, true).then(() => renderPainel());
  });
  let posP = 0, dir = 1;
  $('#bPesca').onclick = () => {
    if (pescaAnima) { cancelAnimationFrame(pescaAnima); pescaAnima = null; finalizarPesca(posP); return; }
    if (X.dormindo || X.estagio === 'ovo') return falar('Agora não dá.', 'sono'); if (X.n.energia < 10) return falar('Tô sem bateria pra pescar…', 'triste');
    tocar('fisgada'); const passo = () => { posP += dir * 1.8; if (posP > 100 || posP < 0) dir *= -1; const c = $('#cursorPesca'); if (c) c.style.left = `calc(${Math.max(0, Math.min(100, posP))}% - 3px)`; pescaAnima = requestAnimationFrame(passo); }; passo();
  };
  $('#bMasmorra').onclick = () => entrarMasmorra();
  const livrosStudio=Object.entries(X.mundosV6?.livros||{});if(livrosStudio.length)p.insertAdjacentHTML('beforeend','<h3>Acervo encontrado no Studio</h3><div class="dica">Identidades originais preservadas; leitura e conhecimento aguardam correspondência documental.</div>'+livrosStudio.map(([id,v])=>'<div class="linha">'+esc(id)+' · '+esc(v.mundo)+'</div>').join(''));
  const fluxos=Object.entries(X.fluxosV6?.mundos||{});if(fluxos.length)p.insertAdjacentHTML('beforeend','<h3>Histórico de exploração V6</h3><div class="dica">Resultados de ações observadas. Coletas durante visita não significam recompensa consolidada; objetivos integrais não homologados.</div>'+fluxos.slice(-20).map(([id,v])=>'<div class="linha">'+esc(id)+' · '+v.visitas+' visitas · '+v.fisicos+' retornos físicos · '+v.emergencias+' recuperações</div><div class="dica">'+Object.entries(v.acoes).map(([k,q])=>esc(k)+' '+q.ok+'✓ / '+q.erro+' erros').join(' · ')+'</div>').join(''));
  const encontros=Object.entries(X.criaturasV6?.mundos||{});if(encontros.length)p.insertAdjacentHTML('beforeend','<h3>Memória de criaturas</h3><div class="dica">Contatos observados, sem prêmio automático. Criaturas hostis causam dano por exposição; as demais são observações sem combate.</div>'+encontros.slice(-20).map(([id,qs])=>'<div class="linha">'+esc(id)+' · '+Object.keys(qs).length+' criaturas conhecidas</div><div class="dica">'+Object.values(qs).reduce((s,q)=>s+q.encontros,0)+' encontros · '+Object.values(qs).reduce((s,q)=>s+q.dano,0)+' dano acumulado</div>').join(''));
  painelSensorV6(p);
  const obs=Object.entries(X.sensoresV6?.apoio||{});if(obs.length)p.insertAdjacentHTML('beforeend','<h3>Memória de superfícies</h3><div class="dica">'+obs.map(([k,v])=>esc(k)+' · '+v.distancia.toFixed(1)+' u percorridas'+(v.friccaoSegundos?' · atrito declarado médio '+(v.friccaoSoma/v.friccaoSegundos).toFixed(2):'')).join('<br>')+'</div>');
  p.insertAdjacentHTML('beforeend','<h3>Museu Vivo</h3><button class="btn s" id="bMuseuV6">Visitar museu evolutivo (grátis)</button>');$('#bMuseuV6').onclick=abrirMuseu;
  if(nivelDesenvolvimento()>=9){p.insertAdjacentHTML('beforeend','<h3>Laboratório V6</h3><button class="btn s" id="bLabFisica">Testar física vertical (piloto grátis)</button>');$('#bLabFisica').onclick=abrirLabFisica;p.insertAdjacentHTML('beforeend','<button class="btn s" id="bLabMecanismos">Testar plataforma móvel (piloto grátis)</button>');$('#bLabMecanismos').onclick=abrirLabMecanismos;}
}
let filtroCorpos = { q: '', g: 'Todos', f: 'todas' };
function contextoManutencao() {
  return {mundoId:visita?.mundo.id,estacaoId:visita?.mundo.metadados?.stations?.find(e=>e.id===MV6.ESTACAO_MANUTENCAO.id)?.id,x:pos.x/ESC_STUDIO,z:pos.y/ESC_STUDIO};
}
function irManutencao() {
  if(MV6.emServico(X))return;
  if (!X || nivelDesenvolvimento()<9 || porta.transitando) return;
  if (visita?.mundo.id===MV6.MUNDO_MANUTENCAO) {
    const e=MV6.ESTACAO_MANUTENCAO;
    if (MV6.emEstacao(contextoManutencao())) { falar('Estou na bancada.', 'feliz'); return; }
    alvo=new THREE.Vector2(e.x*ESC_STUDIO,e.z*ESC_STUDIO); chegada=()=>{falar('Cheguei à bancada. Abra as peças do corpo para reparar.','feliz');renderPainel();}; return;
  }
  if (visita) { falar('Volte gratuitamente ao quarto antes de ir à oficina.','neutro'); return; }
  if (RJ.eficienciaDaLocomocao(X,locoDoCorpo())===0) {
    if (!confirm('Peça quebrada: usar transporte gratuito de recuperação até a bancada, sem travessia física?')) return;
    porta.transitando=true;
    visitarMundoStudio(MV6.mundoManutencao({socorro:true}),{gratis:true}).then(r=>{if(r.ok){colocarPortaDeVolta();registrar(X,'Transporte de recuperação até a oficina de manutenção.');salvarEstado();renderPainel();}else falar(r.erro,'triste');}).catch(e=>falar(String(e),'triste')).finally(()=>{porta.transitando=false;});
    return;
  }
  atravessar({id:MV6.MUNDO_MANUTENCAO,nome:'Oficina de manutenção gratuita',obj:MV6.mundoManutencao(),preco:0});
}
function painelOficinaAvancada(){
 const s=MV6.estadoOficina(X.oficinaV6),q=s.servico,perto=MV6.emEstacao(contextoManutencao()),btn=(acao,tipo,txt)=>'<button class="btn s" data-oficina="'+acao+'" data-tipo="'+tipo+'" '+(perto||acao==='cancelar'?'':'disabled')+'>'+txt+'</button>';
 if(q)return '<h3>Serviço avançado</h3><p>'+esc(q.tipo)+' · '+esc(q.fase)+' · integridade original '+q.antes.toFixed(1)+'%</p>'+ (q.fase==='diagnostico'?btn('desmontar',q.tipo,'Desmontar'):q.fase==='desmontado'?btn('reparo',q.tipo,'Preparar reparo')+btn('troca',q.tipo,'Preparar substituição'):btn('testar',q.tipo,'Confirmar teste de montagem'))+btn('cancelar',q.tipo,'Cancelar e remontar original')+'<div class="dica">Locomoção bloqueada durante o serviço. A vista explodida separa somente grupos identificados no catálogo. Motor interno e peças sem identificação continuam paramétricos.</div>';
 return '<h3>Oficina avançada · estoque de sobressalentes</h3><div class="dica">Compre uma peça compatível ou repare a existente; o serviço usa etapas de diagnóstico, desmontagem, montagem e teste.</div>'+RJ.resumoDesgaste(X).filter(o=>o.ativa&&Object.hasOwn(PRECO_PECA,o.peca)).map(o=>'<div class="linha">'+esc(o.peca)+' · estoque '+(s.estoque[o.peca]||0)+' '+btn('comprar',o.peca,'Comprar 🪙 '+PRECO_PECA[o.peca])+(o.vida<100?btn('diagnosticar',o.peca,'Diagnosticar'):'')+'</div>').join('')+'<div class="dica">Serviços registrados: '+s.historico.length+'</div>';
}
function secaoPecasBolsa() {
  const nv = nivelDesenvolvimento(), loco = locoDoCorpo(); sincronizarPecasAtivas(); const ond = ondeEstou();
  const pecas = RJ.resumoDesgaste(X).map(q => `<div class="linha"><span>${esc(q.peca)} · ${esc(q.estado)} (${q.vida}%)${q.ativa?'':' · guardada'}</span>${q.ativa && q.vida < 100 && nv<MV6.NIVEL_OFICINA && !MV6.emServico(X) ? `<button ${MV6.emEstacao(contextoManutencao())?'':'disabled'} class="btn s" data-consertar="${esc(q.peca)}">Consertar 🪙 ${Math.ceil((PRECO_PECA[q.peca] || 60) * 0.6 * (100 - (X.desgaste.pecas[q.peca] ?? 100)) / 100)}</button>` : ''}</div>`).join('') || '<div class="dica">Este corpo não tem peças que se gastam.</div>';
  const inv = Object.entries(X.inventarioComida || {}).filter(([, n]) => n > 0), car = X.carrinho || { construido: false, itens: {} };
  const bolsa = inv.map(([i, n]) => `<div class="linha"><span>${esc(i)} ×${n}</span>${car.construido ? `<button class="btn s" data-pracarrinho="${esc(i)}">→ carrinho</button>` : ''}</div>`).join('') || '<div class="dica">Bolsa vazia.</div>';
  const doCar = Object.entries(car.itens || {}).map(([i, n]) => `<div class="linha"><span>${esc(i)} ×${n}</span><button class="btn s" data-dacarrinho="${esc(i)}">← bolsa</button></div>`).join('') || '<div class="dica">Carrinho vazio.</div>';
  return `<h3>Peças do corpo (desgaste)</h3><div class="dica">${nv < 9 ? 'Por enquanto não gasta: o desgaste começa no nível 9 e fica completo no 31. ' : ''}Quanto mais ele anda em terreno difícil, mais rápido, e quanto mais carga leva, mais as peças gastam. Desgastada (≤25%) anda a 85%; quase quebrando (≤10%) a 60%; quebrada ele não anda.</div>${pecas}${nv>=9?`<div class="linha"><button class="btn s" id="bManutencao">${visita?.mundo.id===MV6.MUNDO_MANUTENCAO?'Ir até a bancada':'Oficina de manutenção (entrada grátis)'}</button></div><div class="dica">${MV6.emEstacao(contextoManutencao())?'Bancada ao alcance: reparo disponível.':'Reparo só na bancada; peças guardadas não se desgastam.'}</div>`:''}
    ${nv>=MV6.NIVEL_OFICINA?painelOficinaAvancada():''}<h3>Bolsa e carrinho</h3><div class="dica">Bolsa: ${RJ.slotsUsados(X.inventarioComida)}/${RJ.slotsDe(X.estagio)} espaços (cresce com a evolução: 2 → 6 → 12). O carrinho é um objeto do mundo, não a bolsa: fica onde foi deixado e segue as regras do mundo.</div>${bolsa}
    ${car.construido ? `<div class="dica">Carrinho está em: <b>${esc(car.onde)}</b>${car.onde === ond ? ' (ao alcance)' : ' (longe daqui)'}</div>${doCar}` : `<div class="linha"><button class="btn s" id="bCarrinho">Montar um carrinho · 🪙 ${RJ.CARRINHO.custoMoedas} (nível ${RJ.CARRINHO.nivelMin})</button></div>`}`;
}
function painelRoupas(p) {
  const porSlot = Object.entries(SLOTS).map(([sl, nome]) => `<h3>${esc(nome)}</h3><div class="grade">${ROUPAS.filter(r => r.slot === sl).map(r => { const tem = X.guardaRoupa.includes(r.id), uso = X.vestido[sl] === r.id;
    return tem ? `<button class="cap ${uso ? 'on' : ''}" data-vestir="${r.id}">${r.emoji} ${esc(r.nome)}<small>${uso ? 'vestido: clique para tirar' : 'clique para vestir'}</small></button>` : `<button class="cap" disabled style="opacity:.45">❔ ???<small>achado em: ${esc(r.onde.join(', '))}</small></button>`; }).join('')}</div>`).join('');
  const corpos = Object.entries(ESTILOS).map(([k, e]) => `<button class="cap ${estiloValido(X.corpoEstilo) === k ? 'on' : ''}" data-corpo="${k}">${e.emoji} ${esc(e.nome)}<small>${esc(e.desc)}</small></button>`).join('');
  const fc = filtroCorpos, listaM = MODELOS.filter(m => (fc.g === 'Todos' || m.grupo === fc.g) && (fc.f === 'todas' || String(m.fase) === fc.f) && (!fc.q || `${m.nome} ${m.desc} ${m.loco}`.toLowerCase().includes(fc.q)));
  const nvC = nivelDesenvolvimento(), cartoes = listaM.slice(0, 80).map(m => { const lib = RJ.corpoLiberado(m, nvC); return `<button class="cap corpoV2 ${X.corpoEstilo === m.id ? 'on' : ''}" ${lib ? '' : 'style="opacity:.5"'} data-corpo="${m.id}" title="${esc(m.desc)}"><img data-preview="${m.id}" width="192" height="192" alt="Prévia N5">${esc(m.nome)}<small>fase ${m.fase} · ${esc(m.loco)}${lib ? '' : ' · 🔒 nível ' + RJ.nivelMinimoDoCorpo(m.fase)}</small></button>`; }).join('');
  const sel = (v, ops) => ops.map(o => `<option ${String(v) === String(o) ? 'selected' : ''}>${o}</option>`).join('');
  const novos = `<h3>Corpos novos (${MODELOS.length})</h3><div class="dica">Formatos de verdade, não só mais membros: ovo, rodas, esteiras, pernas, drones, polvo, humanoide, mecha… e corpos modulares (embaixo como anda × em cima o que faz). A evolução continua mandando nas cores. As roupas ainda não se encaixam nestes corpos.</div><div class="filtroCorpos"><input id="fcQ" type="search" placeholder="buscar corpo" value="${esc(fc.q)}"><select id="fcG">${sel(fc.g, ['Todos', 'Formatos', 'Modulares'])}</select><select id="fcF">${sel(fc.f, ['todas', ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]])}</select></div><div class="dica">${listaM.length} corpos${listaM.length > 80 ? ' (mostrando 80: use a busca)' : ''}</div><div class="grade gradeCorpos">${cartoes}</div>`;
  p.innerHTML = `<h3>Corpos</h3><div class="dica">Troque o jeito do corpo sem mudar a evolução: bichinho, meio bicho e meio robô, robô ou humanoide (forma do Nerael). As roupas continuam valendo.</div><div class="grade">${corpos}</div>${novos}<button class="btn" id="bCainCorpos">CAIN · Laboratório de corpos</button><div id="cainCorposHost"></div><h3>Guarda-roupa (${X.guardaRoupa.length}/${ROUPAS.length})</h3><div class="dica">Não tem loja: as peças são achadas nos passeios, na pesca e na masmorra. Vista as que quiser; elas aparecem no corpo dele.</div>${porSlot}${secaoPecasBolsa()}`;
  { const q = p.querySelector('#fcQ'), g = p.querySelector('#fcG'), f = p.querySelector('#fcF');
    if (q) q.onchange = () => { filtroCorpos.q = q.value.trim().toLowerCase(); renderPainel(); };
    if (g) g.onchange = () => { filtroCorpos.g = g.value; renderPainel(); };
    if (f) f.onchange = () => { filtroCorpos.f = f.value; renderPainel(); }; }
  {const b=p.querySelector('#bCainCorpos'),host=p.querySelector('#cainCorposHost');b.onclick=async()=>{if(!X||X.estagio==='ovo')return;const scope={stage:X.estagio,form:X.forma,style:X.corpoEstilo||'padrao'};b.disabled=true;try{const ui=await import('./cain-corpos-ui-v7.js');if(host.isConnected)ui.mountCreativeBodies(host,scope)}catch(e){if(host.isConnected)host.textContent='Laboratório indisponível: '+e.message}finally{if(b.isConnected)b.disabled=false}}}
  preencherPrevias(p);
  p.querySelectorAll('[data-corpo]').forEach(b => b.onclick = () => {
    if (MV6.emServico(X)) { falar('Finalize ou cancele o serviço primeiro.','neutro');return; } if (visita?.vertical||[FV.LAB,ME.LAB].includes(visita?.mundo.id)) { falar('Troque o corpo depois de retornar ao quarto.','neutro'); return; } if (!X || X.estagio === 'ovo') { falar('A cápsula ainda não tem corpo para trocar.', 'sono'); return; } { const mm = MODELO_POR_ID[b.dataset.corpo]; if (mm && !RJ.corpoLiberado(mm, nivelDesenvolvimento())) { falar(`Esse corpo só abre no nível ${RJ.nivelMinimoDoCorpo(mm.fase)}. Eu estou no ${nivelDesenvolvimento()}.`, 'neutro'); return; } } X.corpoEstilo = estiloValido(b.dataset.corpo); trocarModelo(); tocar('roupa');
    registrar(X, `Trocou o corpo: ${nomeDoEstilo(X.corpoEstilo)}.`); aprendiz.episodio('corpo_estilo', `corpo_${X.corpoEstilo}`, `corpo ${nomeDoEstilo(X.corpoEstilo)}`, 'douglas_feedback'); falar(`Agora sou ${nomeDoEstilo(X.corpoEstilo)}!`, 'surpreso'); salvarEstado(); renderPainel();
  });
  { const bm=p.querySelector('#bManutencao'); if(bm)bm.onclick=irManutencao; }
  p.querySelectorAll('[data-oficina]').forEach(b=>b.onclick=()=>{if(porta.indo||porta.transitando)return;sincronizarPecasAtivas();const r=MV6.operarOficina(X,b.dataset.oficina,b.dataset.tipo,contextoManutencao(),nivelDesenvolvimento());if(r.ok){alvo=null;chegada=null;if(MV6.emServico(X))inter?.cancelarManipulacao();registrar(X,r.texto);aprendiz.episodio('oficina_v6','peca_'+b.dataset.tipo,r.texto,'uso_programa');}falar(r.texto,r.ok?'feliz':'neutro');salvarEstado();renderPainel();});
  p.querySelectorAll('[data-consertar]').forEach(b => b.onclick = () => { sincronizarPecasAtivas(); const r = RJ.consertarPeca(X, b.dataset.consertar, PRECO_PECA[b.dataset.consertar] || 60, contextoManutencao()); falar(r.texto, r.ok ? 'feliz' : 'neutro'); if (r.ok) registrar(X, r.texto); salvarEstado(); renderPainel(); });
  p.querySelectorAll('[data-pracarrinho]').forEach(b => b.onclick = () => { const r = RJ.jogarNoCarrinho(X, ondeEstou(), b.dataset.pracarrinho, 1); if (!r.ok) falar(r.texto, 'neutro'); salvarEstado(); renderBolsa(); renderPainel(); });
  p.querySelectorAll('[data-dacarrinho]').forEach(b => b.onclick = () => { const r = RJ.pegarDoCarrinho(X, ondeEstou(), b.dataset.dacarrinho, 1); if (!r.ok) falar(r.texto, 'neutro'); salvarEstado(); renderBolsa(); renderPainel(); });
  { const bc = p.querySelector('#bCarrinho'); if (bc) bc.onclick = () => { if (nivelDesenvolvimento() < RJ.CARRINHO.nivelMin) { falar(`Carrinho só a partir do nível ${RJ.CARRINHO.nivelMin}.`, 'neutro'); return; } const r = RJ.construirCarrinho(X); falar(r.texto, r.ok ? 'feliz' : 'neutro'); if (r.ok) registrar(X, r.texto); salvarEstado(); renderPainel(); }; }
  p.querySelectorAll('[data-vestir]').forEach(b => b.onclick = () => { const id = b.dataset.vestir, r = ROUPA_POR_ID[id], res = X.vestido[r.slot] === id ? tirar(X, r.slot) : vestir(X, id);
    if (res.ok) { aplicarRoupas(modelo, corpoEfetivo(FORMAS[X.forma].corpo, X.corpoEstilo), X.vestido); tocar('roupa'); falar(res.texto, 'feliz'); registrar(X, res.texto); aprendiz.episodio('guarda_roupa', `usa_${id}`, res.texto, 'douglas_feedback'); } else falar(res.texto, 'neutro'); renderPainel(); });
}
function presenteInicial() { if (X && X.estagio !== 'ovo' && !X.guardaRoupa.length && ganharRoupa(X, 'laco').ok) registrar(X, 'Ganhou de presente o laço rosa.'); }
async function passear(areaId, jaCobrado = false) {
  if (!X || evoluindo || passeando || !Object.hasOwn(AREAS, areaId)) return;
  if (X.estagio === 'ovo' || X.estagio === 'bebe') return falar('Ainda sou pequeno pra passear!', 'medo');
  if (X.dormindo) return falar('Zzz…', 'sono'); if (X.n.energia < 25) return falar('Tô sem bateria pra passear…', 'triste');
  const P = sortearPasseio(COMIDAS, areaId), A = P.area; passeando = true; alvo = null; chegada = null; if (!jaCobrado) X.n.energia = Math.max(0, X.n.energia - 12);
  falar(`Vou passear: ${A.nome} ${A.emoji}!`, 'animado'); voz.bipes('feliz'); if (modelo) modelo.visible = false;
  await espera(fatorTempo >= 60 ? 1500 : 6000);
  let texto = `${A.emoji} ${A.nome}: `; if (modelo) modelo.visible = true; pos.set(0, 60);
  if (P.selvagem) {
    const r = batalhar(X);
    if (r.ok) { await animarLuta(P.selvagem, A.emoji, r.evento === 'vitoria'); texto += `esbarrou com ${P.selvagem}! ${r.texto} `; emocao.evento(r.evento); ultimoEp = aprendiz.episodio(`${X.estagio}_passeio_${areaId}`, `luta_${r.evento}`, `${P.selvagem}: ${r.texto}`, 'uso_programa', regraBatalha(X, r)); if (r.evento === 'vitoria') registrarUso(X, 'esporte', 'luta_selvagem'); }
    else texto += `viu ${P.selvagem}, mas fugiu (${r.texto}) `;
  }
  const rr = Math.random() < 0.28 ? sortearRoupa(areaId, Math.random, X.guardaRoupa) : null; if (rr && ganharRoupa(X, rr.id).ok) { texto += `achou a peça ${rr.nome}! `; tocar('roupa'); }
  texto += `achou ${P.achados.length} comida(s).`; registrar(X, texto); registrarUso(X, 'esporte', 'passeio_' + areaId); marcarDiaCuidado(X);
  falar(texto, 'animado'); P.achados.forEach(c => adicionarComidaInventario(c, 1));
  if(Math.random()<.22){const candidatos=LIVROS.filter(l=>!livrosEstado().inventario.includes(l.id)&&!livrosEstado().lidos.includes(l.id));if(candidatos.length)ganharLivro(candidatos[Math.floor(Math.random()*candidatos.length)].id,'exploração');}if(Math.random()<.25){X.inventarioRemedios||={kit:0};X.inventarioRemedios.kit++;registrar(X,'Encontrou um kit de remédio durante a exploração.');falar('Também achei um kit de remédio!','orgulhoso');}
  passeando = false; renderLateral(); if (abaAtual === 'brincar') renderPainel();
}
// ------------------------------------------------------------ ações de cuidado
function cuidar(nome, fn = CUIDADOS[nome]) {
  if (!X || evoluindo) return;
  if (X.estagio === 'ovo' && nome !== 'carinho') { falar('A cápsula ainda não abriu. Faça carinho e espere um pouquinho!', 'sono'); return; }
  if(nome==='remedio'){X.inventarioRemedios||={kit:0};if(X.inventarioRemedios.kit<1){falar('O remédio acabou. Procure outro nos mundos.','triste');irPara('mundo');return;}}
  const r = fn(X);
  if(X.estagio==='ovo'&&nome==='carinho'&&r.ok){X.inicio||={passo:0};X.inicio.acariciou=true;if(X.inicio.alimentou){X.inicio.passo=2;X.minutosEstagio=Math.max(X.minutosEstagio,DURACAO_MIN.ovo);falar('Eu senti sua mão pela casquinha. Agora estou pronto para nascer!', 'apaixonado');}else falar('A casquinha sentiu seu carinho. Primeiro preciso da minha barra de bateria.', 'apaixonado');}
  if(nome==='remedio'&&r.ok)X.inventarioRemedios.kit--;
  if (r.evento) emocao.evento(r.evento);
  marcarDiaCuidado(X);
  const ctx = `${X.estagio}_${X.alerta || (X.manha ? 'manha' : 'ok')}`;
  ultimoEp = aprendiz.episodio(ctx, nome, `cuidado: ${nome} (${r.ok ? 'aceitou' : 'recusou'})`, 'douglas_feedback', regraCuidado(X.alerta, nome, r.ok));
  if (r.ok && r.evento === 'comida') animarComer();
  falar(r.texto || conversa.frase(r.evento === 'carinho_cabeca' ? 'carinho_cabeca' : 'elogio'), r.emocao);
  registrar(X, `${nome}: ${r.texto || 'carinho'}`);
  $('#ultima').textContent = nome;
  renderLateral(); if (['cuidar', 'diario'].includes(abaAtual)) renderPainel();
  if(SAVE_V7&&r.ok)salvarEstado();
}
function animarComer() { const J = modelo.userData.J; let i = 0; const t = setInterval(() => { if (J.tronco) J.tronco.rotation.x = (i % 2 ? 0.18 : -0.05); if (++i > 6) { clearInterval(t); if (J.tronco) J.tronco.rotation.x = 0; } }, 180); }

// ------------------------------------------------------------ evolução (animação)
async function fazerEvolucao() {
  if(porta.indo||porta.transitando)return falar('Finalize a viagem antes de evoluir.','neutro');
  if(visita?.vertical||visita?.mecanismos||visita?.mundo.id===FV.LAB)return falar('Volte ao quarto antes de evoluir neste ambiente físico.','neutro');
  if(MV6.emServico(X))return falar('Finalize o serviço da oficina primeiro.','neutro');
  estacaoM001?.fechar();if (!podeEvoluir(X) || evoluindo || (SAVE_V7&&alimentando)) return;
  evoluindo = 1; voz.bipes('surpreso');
  const flash = new THREE.PointLight(0xffffff, 0, 800, 2); flash.position.set(pos.x, 80, pos.y + 40); cena.add(flash);
  falar('Eita… tô sentindo uma coisa diferente!', 'surpreso');
  for (let i = 0; i < 40; i++) { flash.intensity = 4e4 * (i / 40); if (modelo) { modelo.rotation.y += 0.25 + i * 0.02; modelo.scale.setScalar(1 + 0.1 * Math.sin(i)); } await new Promise(r => setTimeout(r, 50)); }
  const c0 = { ...X.c }, v0 = { ...X.vida };
  const estAntes = X.estagio, r = evoluir(X); const rasg = RJ.rasgarAoCrescer(X, estAntes, X.estagio); if(X.estagio==='bebe')X.n.energia=35; trocarModelo(); modelo.position.set(pos.x, 0, pos.y); usouCamera=false; enquadrar();
  for (let i = 40; i >= 0; i--) { flash.intensity = 4e4 * (i / 40); modelo.rotation.y += 0.2; await new Promise(r2 => setTimeout(r2, 40)); }
  cena.remove(flash); evoluindo = 0; emocao.evento('vitoria');
  aprendiz.episodio(`evolucao_${FORMAS[r.de].estagio}`, `forma_${r.para}`, `evoluiu de ${r.de} para ${r.para}`, 'uso_programa', receitaEvolucao(r.de, r.para, c0, v0));
  if (rasg.length) { registrar(X, `Cresceu e rasgou: ${rasg.map(i => ROUPA_POR_ID[i]?.nome || i).join(', ')}.`); setTimeout(() => falar('Ops! Cresci e rasguei minhas roupas. Chapéu e óculos ainda servem!', 'surpreso'), 3500); }
  voz.bipes('muito_feliz'); falar(`Evoluí! Agora eu sou ${FORMAS[r.para].nome}! ${FORMAS[r.para].desc}`, 'muito_feliz');
  salvarEstado(); renderPainel();
}

// ------------------------------------------------------------ visão ampliada: giro 360°, ficha e reciclagem
let zoom3d = null;
function enquadrarZoom(z){
  if(!z.boneco||z.el.clientWidth<2||z.el.clientHeight<2)return;
  z.r.setSize(z.el.clientWidth,z.el.clientHeight,false);z.c.aspect=z.el.clientWidth/z.el.clientHeight;
  const b=new THREE.Box3().setFromObject(z.boneco),e=b.getBoundingSphere(new THREE.Sphere());
  if(!Number.isFinite(e.radius)||e.radius<=0)return;
  // Esfera contém a malha em qualquer rotação; enquadra também formas altas e largas.
  const v=THREE.MathUtils.degToRad(z.c.fov*.5),h=Math.atan(Math.tan(v)*z.c.aspect),dist=e.radius*1.16/Math.sin(Math.min(v,h));
  z.c.position.set(0,e.center.y,dist+Math.hypot(e.center.x,e.center.z));z.c.lookAt(0,e.center.y,0);z.c.near=Math.max(.1,dist-e.radius*2);z.c.far=dist+e.radius*4+100;z.c.updateProjectionMatrix();
}
function atualizarRostoZoom(z,dt){
  const ud=z.boneco?.userData;if(!ud)return;
  if(ud.rosto){if(z.expr!==exprAtual){ud.rosto.definir(exprAtual);z.expr=exprAtual;}ud.rosto.passo(dt);}
  const tex=ud.tela?.userData?.textura;if(tex)tex.needsUpdate=true;
}
function prepararZoom3d() {
  if (zoom3d) return zoom3d;
  const el = $('#zoomVisor'), r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(el.clientWidth, el.clientHeight, false); r.outputColorSpace = THREE.SRGBColorSpace; el.prepend(r.domElement);
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(32, Math.max(1, el.clientWidth) / Math.max(1, el.clientHeight), 1, 2000); c.position.set(0, 85, 430); c.lookAt(0, 60, 0);
  s.add(new THREE.HemisphereLight(0xfff4f7, 0x33283d, 2)); const l = new THREE.DirectionalLight(0xffffff, 2.2); l.position.set(160, 260, 220); s.add(l);
  zoom3d = { el, r, s, c, boneco: null, arrastando: false, x: 0, ry: 0 };
  el.addEventListener('pointerdown', e => { zoom3d.arrastando = true; zoom3d.x = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!zoom3d.arrastando) return; zoom3d.ry += (e.clientX - zoom3d.x) * .012; zoom3d.x = e.clientX; });
  el.addEventListener('pointerup', () => zoom3d.arrastando = false); el.addEventListener('pointercancel', () => zoom3d.arrastando = false);
  let anterior=performance.now();const loop = (agora=performance.now()) => { if (!zoom3d) return;const dt=Math.max(0,Math.min(.1,(agora-anterior)/1000));anterior=agora;if(!$('#zoomXodo').classList.contains('oculto')&&zoom3d.boneco){zoom3d.boneco.rotation.y += (zoom3d.ry - zoom3d.boneco.rotation.y) * .18;atualizarRostoZoom(zoom3d,dt);zoom3d.r.render(zoom3d.s,zoom3d.c);}requestAnimationFrame(loop); };new ResizeObserver(()=>enquadrarZoom(zoom3d)).observe(el);loop();return zoom3d;
}
function abrirZoom() {
  const z = prepararZoom3d(); $('#zoomXodo').classList.remove('oculto'); $('#zoomNome').textContent = X.nome; $('#zoomForma').textContent = `${FORMAS[X.forma].nome} · ${NOME_ESTAGIO[X.estagio]} · geração ${X.geracao}`;
  if (z.boneco) {z.s.remove(z.boneco);z.boneco.userData.liberarN5?.();} { const cE = corpoEfetivo(FORMAS[X.forma].corpo, X.corpoEstilo); z.boneco = montarForma(X.forma, { ...FORMAS[X.forma], corpo: cE }); aplicarRoupas(z.boneco, cE, X.vestido); } z.s.add(z.boneco); z.ry = 0;z.expr=null;atualizarRostoZoom(z,0);enquadrarZoom(z);
  const le=livrosEstado(),aprendidos=X.vocabulario.length+Object.keys(X.objetosUsados||{}).length+Object.keys(X.comidas||{}).length+Object.values(le.conhecimento).reduce((a,b)=>a+b,0),corpo=FORMAS[X.forma].corpo;
  $('#zoomDados').innerHTML = `<h3>Estado completo do ${esc(X.nome)}</h3>${barra('Maturidade',Math.min(100,ESTAGIOS.indexOf(X.estagio)*20+10),'#e7a9c3')}${barra('Inteligência',X.competencias.inteligencia||0,'#9fc6d4')}${barra('Conhecimento',Math.min(100,aprendidos/4),'#9fc6d4')}${barra('Integridade',X.competencias.integridade||0,'#9fd4b4')}${barra('Alegria',X.n.alegria,'#e8cf96')}${barra('Energia',X.n.energia,'#9fd4b4')}<h3>Corpo</h3><p class="dica">Tipo ${esc(corpo.tipo)} · tamanho ${corpo.tam} · ${[corpo.bracos?'braços':'',corpo.pes||corpo.pernas?'pernas/pés':'',corpo.rodas?'rodas':'',corpo.esteira?'esteiras':'',corpo.antena?'antena':''].filter(Boolean).join(' · ')||'corpo básico'}</p><h3>Alimentação</h3><p class="dica">Experimentou ${Object.keys(X.comidas||{}).length} tipos · peso ${Math.round(X.n.peso)} · inventário ${Object.values(X.inventarioComida||{}).reduce((a,b)=>a+b,0)} itens</p><h3>Conhecimento e memória</h3><div class="zoom-grade"><span><b>${X.vocabulario.length}</b> palavras</span><span><b>${le.lidos.length}</b> livros</span><span><b>${Object.keys(le.conhecimento).length}</b> assuntos</span><span><b>${X.diario.length}</b> memórias</span></div><p class="dica">${Object.entries(le.conhecimento).map(([k,v])=>`${esc(k)}: ${v}`).join(' · ')||'Ainda não incorporou livros de conhecimento.'}</p><p class="dica">Arraste o corpo para girar em 3D. O diário é o livro pessoal desta vida: registra experiências, descobertas e conhecimentos incorporados.</p>`;
  $('#bVoltarEvolucao').disabled = !(X.evolucoesAnteriores || []).length;
}
function fecharZoom() { $('#zoomXodo').classList.add('oculto'); }
$('#bZoom').onclick = abrirZoom; $('#bFechaZoom').onclick = fecharZoom; $('#bVoltarEvolucao').onclick = voltarUltimaEvolucao;
$('#bReciclar').onclick = () => { const manter = confirm('Manter o conhecimento, vocabulário e formas descobertas?\n\nOK = manter conhecimento\nCancelar = escolher novamente'); if (manter) { if (confirm('Reciclar agora para o estado de ovo, mantendo o conhecimento?')) reciclarParaOvo(true); } else if (confirm('Reciclar para ovo e também apagar o conhecimento aprendido? Esta parte não pode ser desfeita.')) reciclarParaOvo(false); };

// ------------------------------------------------------------ anel de oclusão (06/12): círculo pulsante quando há parede entre a câmera e o bichinho
let anelOclusao = null, tOclusao = 0, ocluido = false; const raioOclusao = new THREE.Raycaster();
function oclusaoAnel(dt, agora) {
  if (!anelOclusao) { const g = new THREE.RingGeometry(0.82, 1, 40); const m = new THREE.MeshBasicMaterial({ color: 0xffd6f0, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, side: THREE.DoubleSide }); anelOclusao = new THREE.Mesh(g, m); anelOclusao.renderOrder = 999; anelOclusao.visible = false; cena.add(anelOclusao); }
  tOclusao -= dt;
  if (tOclusao <= 0) {
    tOclusao = 0.2; const alvoP = new THREE.Vector3(pos.x, visita.chaoY + 40, pos.y), dir = alvoP.clone().sub(camera.position), dist = dir.length();
    raioOclusao.set(camera.position, dir.normalize()); raioOclusao.far = Math.max(0, dist - 12);
    ocluido = raioOclusao.intersectObjects(visita.grupo.children, false).length > 0;
  }
  anelOclusao.visible = ocluido;
  if (ocluido) { anelOclusao.position.set(pos.x, visita.chaoY + 40, pos.y); anelOclusao.quaternion.copy(camera.quaternion); const esc = 38 * (1 + 0.18 * Math.sin(agora / 220)); anelOclusao.scale.set(esc, esc, 1); anelOclusao.material.opacity = 0.55 + 0.4 * (0.5 + 0.5 * Math.sin(agora / 220)); }
}
// ------------------------------------------------------------ XODÓ Studio: visitar mundos construídos no Studio (06/12)
async function visitarMundoStudio(w, { gratis = true } = {}) {
  if(MV6.emServico(X))return {ok:false,erro:'Serviço de manutenção ativo.'};
  if(!X||X.estagio==='ovo')return {ok:false,erro:'A cápsula ainda não abriu.'};
  const v = validarMundo(w); if (!v.ok) { falar('Esse mundo não abriu: ' + v.erro, 'triste'); return { ok: false, erro: v.erro }; }
  const m = WM.prepararMundo(v.mundo,nivelDesenvolvimento(),X.mundosV6);
  const vertical=VV.prepararVertical(m,nivelDesenvolvimento(),locoDoCorpo());
  if([FV.LAB,ME.LAB].includes(m.id)&&!FV.perfil(locoDoCorpo()))return {ok:false,erro:'Locomoção incompatível com o laboratório piloto.'}; const caixas = caixasDoMundo(m), chaoY = m.spawn.y * ESC_STUDIO;
  let px = m.spawn.x * ESC_STUDIO, pz = m.spawn.z * ESC_STUDIO;
  const limite=Math.max(0,m.area*ESC_STUDIO/2-40),dentro=(x,z)=>Math.abs(x)<=limite&&Math.abs(z)<=limite;
  if (!dentro(px,pz)||bloqueia(caixas, px, pz, chaoY)) { const livre = pontoLivre(caixas, px, pz, chaoY, Math.random, {aceita:dentro}); if (!livre) return {ok:false,erro:'Entrada bloqueada.'}; px = livre.x; pz = livre.z; }
  if(vertical){const s={x:px,z:pz,y:chaoY},r=VV.mover(vertical,s,s);if(!r.ok)return {ok:false,erro:'Entrada vertical sem apoio confirmado.'};VV.iniciarTrilha(vertical,r.estado);}
  if (!gratis && m.entradaMoedas) { X.economia = X.economia || { moedas: 0, trabalhos: 0, qualidade: 0 }; if (X.economia.moedas < m.entradaMoedas) { falar(`Faltam ${m.entradaMoedas - X.economia.moedas} moedas para entrar.`, 'triste'); return { ok: false, erro: 'sem moedas' }; } X.economia.moedas -= m.entradaMoedas; }
  const mecanismos=m.id===ME.LAB?ME.iniciarMecanismos({...w,objects:m.pecas.map(p=>p.origem)},FV.perfil(locoDoCorpo())):null;
  if(mecanismos&&!mecanismos.spawnFound)return {ok:false,erro:'Sem apoio no laboratório.'};
  const grupo = montarMundo3D(m); sairMundoStudio(true);
  inter?.cancelarManipulacao(); quarto.raiz.visible = false; quarto.oculto = true; cena.add(grupo);
  pos.set(mecanismos?mecanismos.actor.x*ESC_STUDIO:px, mecanismos?mecanismos.actor.z*ESC_STUDIO:pz); alvo = null; chegada = null; visita = { mundo: m, grupo, caixas, pecasPorId:new Map(m.pecas.map(p=>[p.id,p])), chaoY:mecanismos?mecanismos.actor.y*ESC_STUDIO:vertical?vertical.trilha[0].y:chaoY,mecanismos,vertical,encontros:CR.iniciarEncontros(m) };
  visita.fluxo=FL.iniciarVisita(m,{posicaoValidada:true,museu:m.id===MU.MUSEU,criaturas:visita.encontros.criaturas.length>0,sensor:!mecanismos&&m.id!=='M001'});
  const A = m.area * ESC_STUDIO; usouCamera = true; controles.target.set(px, chaoY + 40, pz); camera.position.set(px + 380, chaoY + 520, pz + 820); controles.maxDistance = A * 2.5; controles.update();      // a câmera segue o Xodó no mundo
  registrar(X, `Visitou o mundo ${m.nome} (${m.pecas.length} peças).`); falar(`Cheguei em ${m.nome}!`, 'surpreso'); aprendiz.episodio('studio_visita', `mundo_${m.id}`, m.nome, 'douglas_feedback');
  return { ok: true, mundo: m };
}
function sairMundoStudio(silencioso = false) {
  estacaoM001?.fechar();if (!visita) return; RT.invalidar(visita);if (!silencioso && X) X.sessaoMundo = { itens: {} }; { const bv = $('#bVoltarPorta'); if (bv) bv.style.display = 'none'; } cena.remove(visita.grupo); if (anelOclusao) anelOclusao.visible = false; ocluido = false; if (visita.grupo.userData.liberar) visita.grupo.userData.liberar(); visita = null; quarto.raiz.visible = true; quarto.oculto = false;
  pos.set(0, 60); alvo = null; chegada = null; controles.maxDistance = 1800; usouCamera = false; enquadrar(); if (!silencioso) falar('Voltei pra casa!', 'feliz');
}
let listaStudio = null;
async function listarStudio() { if (!listaStudio) listaStudio = (await api('/api/studio/listar', {})).mundos || []; return listaStudio; }
async function abrirStudioPorId(id, gratis = true, valido=()=>true) { const r = await api('/api/studio/mundo', { id }); if(!valido())return {ok:false,erro:'Viagem cancelada.'};return visitarMundoStudio(r.mundo, { gratis }); }
// cada mundo da porta do habitat ganha um mundo do Studio fixo (pela semente dele), para a porta virar um lugar de verdade
async function studioParaMundoDaPorta(m,valido=()=>true) { try { const todos = await listarStudio(); if (!valido()||!todos.length) return; const tema = `${m.nome} ${m.tema || ''}`.toLowerCase(), pref = /pesca|mar|ilha|aqu/.test(tema) ? /canais|água|agua|ilha|lago/i : /doce|fábrica|fabrica|cozinha/.test(tema) ? /jardins e coleta|vila|coleta/i : /jardim|floresta|horta/.test(tema) ? /jardins|bosque|floresta/i : null; const l0 = pref ? todos.filter(w => pref.test(`${w.categoria || ''} ${w.nome}`)) : [], l = l0.length ? l0 : todos; const e = l[(m.semente || 0) % l.length]; /* 07/12: o mundo do Studio combina com o tema da porta */ const r=await abrirStudioPorId(e.id,true,valido);if(!valido()||!r?.ok)return; registrar(X, `A porta levou a ${m.nome}, vindo da biblioteca de mundos como "${e.nome}".`); } catch (err) { /* sem a pasta do Studio, a porta continua só como estado */ } }
// ------------------------------------------------------------ 07/12: PORTA DOS MUNDOS DE VERDADE (pedido do doug + Livro Mestre 18.1/18.2)
// 1º toque abre a folha. 2º toque (ou "ir até a porta") ele ANDA até ela. Chegando, aparece a alavanca: puxar = dado de 100 lados → mundo, nome e preço.
// Pagou: o vórtice aparece, ele ENTRA pela abertura e a cena muda. A volta é pela porta do mundo (grátis). Nada de teleporte por clique.
const porta = { aberta: false, indo: false, perto: false, destino: null, ida:null, rotaId:0, uiId:0 };
function cancelarIdaV6(){PI.cancelar(porta,RJ.finalizarEntrada);porta.rotaId++;porta.uiId++;if(chegada===porta.chegada){alvo=null;chegada=null;}porta.chegada=null;porta.falhaIda=null;porta.indo=false;porta.transitando=false;porta.perto=false;porta.aberta=false;porta.destino=null;painelPorta('');quarto.mostrarVortice(false);quarto.mostrarAlavanca(false);quarto.fecharPortal();$('#fadeMundo')?.classList.remove('on');if(modelo)modelo.scale.setScalar(1);}
const PORTA_XZ = { x: 265, z: -323 };
function painelPorta(html) {
  let el = $('#portaPainel'); if (!el) { el = document.createElement('div'); el.id = 'portaPainel'; el.className = 'porta-painel'; $('#cena').appendChild(el); }
  el.innerHTML = html || ''; el.style.display = html ? 'block' : 'none'; return el;
}
function listaDestinosBase() { return [[MU.MUSEU,'Museu Vivo · experiências'],['M001','Mundo Free M001 · trabalho gratuito'],['m2_0', '🎣 Ilha de pesca'], ['m4_0', '🍬 Fábrica de doces'], ['m0_0', '🌿 Jardim suspenso']]; }
async function cliqueNaPorta() {
  if (!X || X.estagio==='ovo' || visita || evoluindo || porta.transitando) return;
  if (RJ.descansando(X)) { falar(`Estou zonzo… preciso descansar mais ${RJ.minutosDeDescanso(X)} min antes de sair.`, 'sono'); return; }
  if (!porta.aberta) { const dono=X,id=++porta.uiId;porta.aberta = true; await quarto.abrirPortal(); if(X!==dono||id!==porta.uiId||!porta.aberta)return;quarto.mostrarAlavanca(true); falar('A porta abriu! Toque nela de novo e eu vou até lá puxar a alavanca.', 'curioso'); return; }
  if (pertoDaPorta()) { painelAlavanca(); return; }
  irAtePorta(() => { painelAlavanca(); });
}
function obstaculosQuartoV6(){return [...quarto.objs.values()].filter(o=>o.grupo.visible&&!o.quebrado&&!['janela','espelho'].includes(o.id)).map(o=>({id:o.id,x:o.x,z:o.z,r:Math.max(12,o.raio*.72)}));}
function pertoDaPorta() { const o=quarto.objs.get('portal');return !visita&&porta.perto&&!!o&&Math.hypot(pos.x-o.x,pos.y-SALA.zmin)<5&&segmentoQuarto({x:pos.x,z:pos.y},{x:o.x,z:SALA.zmin},obstaculosQuartoV6(),SALA); }
function irAtePorta(depois) {
  const rotaId=++porta.rotaId; // substituir callback antigo, inclusive se a rota já estava em andamento
  const o=quarto.objs.get('portal'),dono=X,ini={x:pos.x,z:pos.y},fim={x:o.x,z:SALA.zmin},rota=rotaQuarto(ini,fim,obstaculosQuartoV6(),SALA);
  if(!rota){porta.indo=false;porta.perto=false;alvo=null;chegada=null;falar('Não encontrei um caminho livre até a porta.','curioso');return false;}
  porta.indo=true;porta.perto=false;porta.indoT=performance.now();falar('Indo até a porta…','animado');
  const falha=()=>{if(rotaId!==porta.rotaId||X!==dono)return;cancelarIdaV6();alvo=null;chegada=null;falar('O caminho até a porta foi bloqueado. Nenhuma moeda cobrada.','curioso');};
  const proximo=()=>{if(X!==dono||visita||!porta.indo||rotaId!==porta.rotaId)return;const p=rota.shift();if(!p){if(Math.hypot(pos.x-fim.x,pos.y-fim.z)>=5)return falha();porta.indo=false;porta.perto=true;ang=Math.atan2(PORTA_XZ.x-pos.x,PORTA_XZ.z-pos.y);depois?.();return;}if(!segmentoQuarto({x:pos.x,z:pos.y},p,obstaculosQuartoV6(),SALA))return falha();alvo=new THREE.Vector2(p.x,p.z);chegada=proximo;};
  porta.chegada=proximo;porta.falhaIda=falha;proximo();return porta.indo||porta.perto;
}
function painelAlavanca(extra = '') {
  const pg = RJ.podeGirar(X), base = listaDestinosBase().map(([id, n]) => `<button class="btn s" data-pbase="${id}">${n}</button>`).join(' ');
  painelPorta(`<div class="pp-topo"><b>🚪 Porta dos mundos</b><button class="pp-x" id="ppFechar" title="Fechar a porta">×</button></div>
    <div class="pp-linha"><div id="ppDado" class="dadoBox"></div><div><button class="btn" id="ppPuxar" ${pg.ok ? '' : 'disabled'}>🎚️ Puxar a alavanca</button><div class="dica">${pg.ok ? 'O dado de 100 lados escolhe o mundo, o nome e o preço da ida. A volta é grátis.' : `A alavanca esfria: mais ${pg.faltaMin} min.`} 🪙 ${X.economia?.moedas || 0}${RJ.primeiraViagemGratis(X) ? ' · <b>a 1ª viagem é grátis</b>' : ''}${Object.keys(X.mundosLembrados || {}).length ? ` · conhece ${Object.keys(X.mundosLembrados).length} mundo(s)` : ''}</div></div></div>
    <div id="ppRes">${extra}</div><div class="dica">Mundo base (sempre grátis):</div><div class="pp-base">${base}</div>`);
  $('#ppFechar').onclick = fecharPorta;
  const b = $('#ppPuxar'); if (b) b.onclick = puxarAlavancaNaPorta;
  document.querySelectorAll('[data-pbase]').forEach(x => x.onclick = () => { if(x.dataset.pbase===MU.MUSEU)return abrirMuseu();if(x.dataset.pbase==='M001')return atravessar({id:'M001',nome:'Mundo Free M001',obj:M001.mundoM001(),preco:0});const m = MUNDOS.find(q => q.id === x.dataset.pbase); if (m) atravessar({ id: m.id, nome: m.nome, studio: false, preco: 0 }); });
}
async function fecharPorta() { if(porta.transitando)return;cancelarIdaV6(); }
async function listaMundosSorteio() {
  let lista = []; try { lista = (await listarStudio()).map(w => ({ id: w.id, nome: w.nome, dificuldade: w.dificuldade || 3, pecas: w.pecas || 0, studio: true })); } catch (e) {}
  // M001 pertence ao núcleo local. Não sortear um destino que exige a biblioteca Studio quando ela está indisponível.
  if(SAVE_V7&&!lista.length)return [];
  if (!lista.length) lista = MUNDOS.map(m => ({ id: m.id, nome: m.nome, dificuldade: 1 + m.perigo + (m.tamanho > 6 ? 1 : 0), pecas: m.tamanho * 60, studio: false }));
  return lista;
}
async function girarDado(el, numeroFinal) {
  el.innerHTML = `<svg viewBox="0 0 100 100" width="92" height="92"><polygon class="dadoPoli" points="50,4 88,22 96,62 70,94 30,94 4,62 12,22" fill="#f7e9f0" stroke="#d9a7c0" stroke-width="3"/><text class="dadoNum" x="50" y="60" text-anchor="middle" font-size="30" fill="#7a5a6a">?</text></svg>`;
  const poli = el.querySelector('.dadoPoli'), num = el.querySelector('.dadoNum'); poli.style.transformOrigin = '50% 50%'; poli.style.transformBox = 'fill-box';
  poli.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(900deg) scale(1.12)' }, { transform: 'rotate(1080deg) scale(1)' }], { duration: 1500, easing: 'cubic-bezier(.2,.8,.2,1)' });
  for (let i = 0; i < 12; i++) { num.textContent = String(1 + Math.floor(Math.random() * 100)); await new Promise(r => setTimeout(r, 90 + i * 14)); } num.textContent = String(numeroFinal);
}
async function puxarAlavancaNaPorta() {
  const pg = RJ.podeGirar(X); if (!pg.ok) return painelAlavanca();const dono=X,id=++porta.uiId,valid=()=>X===dono&&porta.uiId===id&&porta.aberta&&!porta.transitando&&!!$('#ppRes');
  $('#ppPuxar').disabled = true; falar('Vou puxar a alavanca!', 'animado'); await quarto.puxarAlavanca();
  if(!valid())return;const lista=await listaMundosSorteio();if(!valid())return;const n = RJ.rolarD100(), sort = RJ.mundoDoNumero(n, lista, (X.geracao || 1) * 131 + (X.portal?.pagos || 0));
  if (!sort) { $('#ppRes').textContent = SAVE_V7?'Biblioteca Studio indisponível. Você pode entrar gratuitamente no Mundo Free M001 abaixo.':'Nenhum mundo disponível agora.'; $('#ppPuxar').disabled=false; return; }
  RJ.registrarGiro(X, sort); salvarEstado(); await girarDado($('#ppDado'), sort.numero);if(!valid())return;
  const niv = nivelDesenvolvimento(), rec = RJ.nivelRecomendado(sort.dificuldade);
  $('#ppRes').innerHTML = `<div class="pp-sorteio"><b>🎲 ${sort.numero}</b> → <b>${esc(sort.mundo.nome)}</b><br>dificuldade ${sort.dificuldade}/6 · ida <b>🪙 ${sort.preco}</b> (volta grátis) · recomendado nível ${rec}${niv < rec ? '<br><i>Ele ainda é fraco para esse mundo; se não der conta, volta de graça.</i>' : ''}</div><div class="pp-linha"><button class="btn" id="ppPagar">${RJ.primeiraViagemGratis(X) ? 'Atravessar (1ª viagem grátis' + ')' : 'Pagar 🪙 ' + sort.preco + ' e atravessar'}</button><button class="btn s" id="ppNao">Agora não</button></div>`;
  $('#ppNao').onclick = () => { falar('Fica para outra vez.', 'neutro'); painelAlavanca(); };
  $('#ppPagar').onclick = () => { if (porta.transitando) return; atravessar({ ...sort.mundo, preco: sort.preco, entradaId: sort.entradaId, sorteada: true }); };
}
// leva o Xodó pela porta até o destino (mundo do Studio ou mundo da porta). destino.preco já foi pago antes de chamar.
async function atravessar(destino) {
  if(!destino||!X||visita||X.estagio==='ovo'||porta.transitando||evoluindo||MV6.emServico(X)||RJ.descansando(X))return;
  const dono=X,entradaId=destino.entradaId||RJ.novaEntrada(dono),t=PI.iniciar(porta,dono,entradaId);if(!t)return;
  porta.uiId++;porta.transitando=true;painelPorta('');porta.destino=destino;
  const valido=()=>PI.atual(porta,t,X)&&porta.transitando;
  const falhar=(texto)=>{if(!valido())return;const atravessou=t.fase==='TRAVESSIA';if(visita)sairMundoStudio(true);cancelarIdaV6();if(dono.habitat)dono.habitat.mundoAtual=null;if(SAVE_V7)dono.viagemV7=null;dono.sessaoMundo={itens:{}};if(atravessou&&t.aproximacao)pos.set(t.aproximacao.x,t.aproximacao.z);falar(texto,'triste');salvarEstado();renderPainel();};
  const entrar=async()=>{
    if(!valido()||!PI.comecar(porta,t,X))return;t.aproximacao={x:pos.x,z:pos.y};
    try{
      const gr=destino.sorteada&&RJ.primeiraViagemGratis(dono),preco=gr?0:destino.preco||0;
      if(preco){const r=RJ.pagarEntrada(dono,{entradaId,preco});if(!r.ok){falhar(r.texto);return;}t.reservada=true;if(SAVE_V7){if(!await salvarEstado()){falhar('Não consegui gravar a reserva. Entrada cancelada.');return;}if(!valido())return;}else salvarEstado();}
      quarto.mostrarVortice(true);falar('Lá vou eu para '+destino.nome+'!','surpreso');await new Promise(r=>setTimeout(r,500));if(!valido())return;
      await entrarNaAbertura(PORTA_XZ.x,PORTA_XZ.z,valido);if(!valido())return;await fade(true);if(!valido())return;
      dono.sessaoMundo={itens:{}};let ok=false;const h=habitat();
      if(destino.obj){const r=await visitarMundoStudio(destino.obj,{gratis:true});ok=!!r?.ok;}
      else if(destino.studio){const r=await abrirStudioPorId(destino.id,true,valido);ok=!!r?.ok;}
      else{const m=MUNDOS.find(q=>q.id===destino.id);if(m){await studioParaMundoDaPorta(m,valido);if(!valido())return;ok=!!visita;if(ok){h.mundoAtual=m.id;if(!h.mundosVisitados.includes(m.id))h.mundosVisitados.push(m.id);dono.habitat=h;registrar(dono,'Atravessou a porta para '+m.nome+'.');}}}
      if(!valido())return;if(!ok||!visita){falhar('Esse mundo não abriu. Entrada devolvida quando cobrada.');return;}
      RJ.lembrarMundo(dono,destino.id||destino.obj?.id||destino.nome,destino.nome);
      if(SAVE_V7){if(!h.mundosVisitados.includes(visita.mundo.id))h.mundosVisitados.push(visita.mundo.id);dono.habitat=h;dono.viagemV7={mundo:visita.mundo.id,entradaId};}
      if(modelo)modelo.scale.setScalar(1);quarto.mostrarVortice(false);porta.aberta=false;porta.perto=false;quarto.fecharPortal();colocarPortaDeVolta();
      await fade(false);if(!valido())return;if(gr)RJ.usarPrimeiraViagem(dono);PI.liquidar(porta,t,dono,true,RJ.finalizarEntrada);porta.transitando=false;porta.destino=null;if(SAVE_V7){if(!await salvarEstado())falar('Falha ao salvar a chegada. Exporte um backup.','triste');}else salvarEstado();
      if([MU.MUSEU,FV.LAB,ME.LAB].includes(visita?.mundo.id))irPara('mundo');else renderPainel();
    }catch(e){falhar('Não consegui concluir a viagem: '+String(e?.message||e));}
  };
  try{if(!porta.aberta){porta.aberta=true;await quarto.abrirPortal();}if(!valido())return;if(pertoDaPorta())entrar();else if(!irAtePorta(entrar)){falhar('Não encontrei caminho livre até a porta.');return;}setTimeout(()=>{if(valido()&&PI.atual(porta,t,X,'ROTA'))falhar('Não consegui chegar à porta. Nenhuma moeda cobrada.');},45000);}catch(e){falhar('Não consegui abrir a porta.');}
}
function fade(escurecer) { let f = $('#fadeMundo'); if (!f) { f = document.createElement('div'); f.id = 'fadeMundo'; $('#cena').appendChild(f); } f.classList.toggle('on', !!escurecer); return new Promise(r => setTimeout(r, 450)); }
// caminha para dentro da abertura (sem colisão: é a travessia) e encolhe um pouco, como quem entra
function entrarNaAbertura(x, z, valido=()=>true) {
  return new Promise(resolve => { alvo = null; chegada = null; const ini = performance.now(), p0 = pos.clone(), dur = 900;
    const q = t => { if(!valido())return resolve(); const k = Math.min(1, (t - ini) / dur); pos.set(p0.x + (x - p0.x) * k, p0.y + (z - p0.y) * k); ang = Math.atan2(x - p0.x, z - p0.y); if (modelo) modelo.scale.setScalar(1 - 0.35 * k); if (k < 1) requestAnimationFrame(q); else resolve(); }; requestAnimationFrame(q); });
}
// no mundo: a mesma porta fica no ponto de chegada; voltar = andar até ela e atravessar (grátis)
function colocarPortaDeVolta() {
  if (!visita) return; const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd9a7c0, roughness: .5 }), v = new THREE.MeshBasicMaterial({ color: 0xcdb8f0, transparent: true, opacity: .75, toneMapped: false });
  const px = pos.x, pz = pos.y - 40; for (const [w, h, x, y] of [[12, 200, -55, 100], [12, 200, 55, 100], [122, 12, 0, 206]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 12), m); b.position.set(x, y, 0); g.add(b); }
  const d = new THREE.Mesh(new THREE.CircleGeometry(46, 40), v); d.scale.set(1, 1.9, 1); d.position.set(0, 98, 1); g.add(d); g.position.set(px, visita.chaoY, pz); visita.grupo.add(g); visita.portaVolta = { x: px, z: pz + 40, y:visita.chaoY, g, disco: d };
  const b = $('#bVoltarPorta') || (() => { const e = document.createElement('button'); e.id = 'bVoltarPorta'; e.className = 'btn porta-voltar'; e.textContent = '🚪 Voltar pela porta (grátis)'; $('#cena').appendChild(e); return e; })();
  b.style.display = 'block'; b.textContent='🚪 Voltar pela porta (grátis)'; b.onclick = voltarPelaPorta;
}
function voltarPelaPorta() {
  if(MV6.emServico(X)){falar('Finalize ou cancele o serviço na bancada antes de sair.','neutro');return;}
  estacaoM001?.fechar();if (!visita || !visita.portaVolta || porta.indo || porta.transitando) return; const mundoAtual = visita, pv = visita.portaVolta, tentativa=RT.iniciarRetorno(visita), dono=X; porta.indo = true; falar('Vou voltar pela porta.', 'neutro');
  let feito = false; const ir = async (emergencia = false) => { if (feito || visita !== mundoAtual || X!==dono) return; if(!RT.travessia(visita,tentativa,{x:pos.x,z:pos.y,y:visita.chaoY},pv,emergencia)){if(!emergencia)falha();return;} feito = true; chegada = null; alvo = null; porta.transitando = true; porta.indo = false; if (emergencia) registrar(X,'Retorno de emergência gratuito: rota física não confirmada.'); else if(!visita.vertical)await entrarNaAbertura(pv.x,pv.z-30,()=>visita===mundoAtual&&X===dono&&RT.atual(visita,tentativa,'TRAVESSIA')); if(visita!==mundoAtual||X!==dono||!RT.atual(visita,tentativa,'TRAVESSIA'))return; await fade(true); if(visita!==mundoAtual||X!==dono||!RT.atual(visita,tentativa,'TRAVESSIA')){await fade(false);return;} const b = $('#bVoltarPorta'); if (b) b.style.display = 'none'; if(!emergencia){const r=WM.consolidar(X,mundoAtual.mundo);if(r.ok&&r.moedas)registrar(X,'Recompensas do mundo: +'+r.moedas+' moedas.');if(r.ok&&r.livros?.length)registrar(X,'Livros do Studio trazidos: '+r.livros.join(', ')+'. Conteúdo ainda sem correspondência confirmada.');if(!r.ok)registrar(X,'Recompensas não consolidadas: estado inválido ou limite de armazenamento.');}else if(mundoAtual.mundo.pendentes?.length||mundoAtual.mundo.livrosPendentes?.length)registrar(X,'Recuperação: recompensas não consolidadas retornam ao mundo.'); FL.finalizar(X,mundoAtual.fluxo,{fisico:!emergencia,emergencia}); sairMundoStudio(); habitat().mundoAtual = null;if(SAVE_V7)X.viagemV7=null; X.sessaoMundo = { itens: {} };
    if (modelo) modelo.scale.setScalar(1); pos.set(PORTA_XZ.x - 20, PORTA_XZ.z + 95); quarto.mostrarAlavanca(false); await fade(false); porta.transitando=false; const gravado=await salvarEstado();FL.confirmarGravacao(mundoAtual.fluxo,gravado);renderPainel(); };
  const falha = () => { if (feito || visita !== mundoAtual || !RT.falhar(visita,tentativa)) return; porta.indo=false; chegada=null; alvo=null; falar('Não encontrei caminho físico até a porta. Você pode tentar de novo ou pedir recuperação gratuita.','curioso'); const b=$('#bVoltarPorta'); if (b) { b.textContent='🚪 Tentar novamente ou recuperar (grátis)'; b.onclick=()=>{ if(confirm('Recuperar no quarto sem travessia física?')) ir(true); else voltarPelaPorta(); }; } };
  visita.falhaRetorno=falha;
  if(visita.mecanismos){visita.querEmbarcar=false;const pts=[[pos.x,-3*ESC_STUDIO],[pv.x,-3*ESC_STUDIO],[pv.x,pv.z]];const proximo=()=>{if(visita!==mundoAtual||feito||!RT.atual(visita,tentativa,'ROTA'))return;const p=pts.shift();if(!p){ir();return;}alvo=new THREE.Vector2(...p);chegada=proximo;};proximo();}else if(visita.vertical){const rota=VV.retornoVertical(visita.vertical,{x:pos.x,z:pos.y,y:visita.chaoY});if(!rota){falha();return;}const proximo=()=>{if(visita!==mundoAtual||feito||!RT.atual(visita,tentativa,'ROTA'))return;const p=rota.shift();if(!p){ir();return;}alvo=new THREE.Vector2(p.x,p.z);chegada=proximo;};proximo();}else if(visita.mundo.id===FV.LAB){if(!rotaLab(pv.x,pv.z,()=>ir())){falha();return;}}else if(visita.mundo.id===MU.MUSEU){if(!rotaMuseu(pv.x,pv.z,()=>ir())){falha();return;}}else if(visita.mundo.id==='M001'){if(!irRotaM001([pv.x,pv.z],()=>ir())) { falha(); return; }} else {
    const limite=Math.max(0,visita.mundo.area*ESC_STUDIO/2-40),rota=rotaEstatica(visita.caixas,{x:pos.x,z:pos.y},{x:pv.x,z:pv.z},visita.chaoY,limite);
    if(!rota){falha();return;}
    const proximo=()=>{if(visita!==mundoAtual||feito||!RT.atual(visita,tentativa,'ROTA'))return;const p=rota.shift();if(!p){ir();return;}alvo=new THREE.Vector2(p.x,p.z);chegada=proximo;};proximo();
  }
  setTimeout(()=>{if(!feito&&visita===mundoAtual&&RT.atual(visita,tentativa,'ROTA')){if(RT.podeChegar({x:pos.x,z:pos.y,y:visita.chaoY},pv))ir();else falha();}},60000);
}
// ------------------------------------------------------------ 07/12 Livro Mestre 5.2: apontar no chão
// 1 toque = chama a atenção (ele olha); 2 toques no mesmo ponto = "vá até ali". Ele decide (aceita, hesita, recusa, não entende).
let marcaApontar = null, marcaAte = 0;
function marcarPonto(x, z, cor) {
  if (!marcaApontar) { marcaApontar = new THREE.Mesh(new THREE.RingGeometry(10, 16, 32), new THREE.MeshBasicMaterial({ color: 0xffd6f0, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide })); marcaApontar.rotation.x = -Math.PI / 2; cena.add(marcaApontar); }
  marcaApontar.material.color.set(cor || 0xffd6f0); marcaApontar.position.set(x, (visita ? visita.chaoY : 0) + 1.5, z); marcaApontar.visible = true; marcaAte = performance.now() + 1400;
  const some = () => { if (!marcaApontar) return; if (performance.now() >= marcaAte) { marcaApontar.visible = false; return; } const k = (marcaAte - performance.now()) / 1400; marcaApontar.scale.setScalar(1 + (1 - k) * .6); marcaApontar.material.opacity = .9 * k; requestAnimationFrame(some); }; requestAnimationFrame(some);
}
function aoApontar(x, z, duplo) {
  if(MV6.emServico(X)||porta.indo||porta.transitando)return;
  if([FV.LAB,ME.LAB].includes(visita?.mundo.id))return; // percurso controlado pelos pilotos
  if (!X || !modelo || estacaoM001?.ativa || evoluindo || passeando || (inter && inter.est.segurando)) return;
  if (!visita) { x = Math.max(SALA.xmin, Math.min(SALA.xmax, x)); z = Math.max(SALA.zmin, Math.min(SALA.zmax, z)); }
  else if (!visita.vertical&&bloqueia(visita.caixas, x, z, visita.chaoY)) { const l = pontoLivre(visita.caixas, x, z, visita.chaoY); if (!l) return; x = l.x; z = l.z; }
  if (!duplo) { marcarPonto(x, z, 0xffd6f0); if (X.estagio !== 'ovo' && !X.dormindo) { ang = Math.atan2(x - pos.x, z - pos.y); expr('curioso', 1.2); } return; }
  const d = RJ.decidirApontar(X); RJ.registrarApontar(X, d.acao); marcarPonto(x, z, d.acao === 'vai' || d.acao === 'hesita' ? 0xc8f0d8 : 0xf0c8c8);
  const origemVisita=visita,donoPedido=X;const ir = () => { if(X!==donoPedido||visita!==origemVisita||porta.indo||porta.transitando||MV6.emServico(X))return; porta.perto = false; alvo = new THREE.Vector2(x, z); chegada = () => { expr('feliz', 1.2); }; };
  if (d.acao === 'vai') { motivoAtual = 'apontado pelo doug'; ir(); falar('Vou ali!', 'animado'); }
  else if (d.acao === 'hesita') { expr('desconfiado', 1.2); falar('Hum… ali?', 'curioso'); setTimeout(() => { if (!alvo && !passeando) ir(); }, 900 + Math.random() * 1100); }
  else if (d.acao === 'nao_entende') { ang = Math.atan2(x - pos.x, z - pos.y); expr('curioso', 1.5); falar('?', 'curioso'); }
  else if (d.acao === 'nao_consegue') { expr('curioso', 1.5); }
  else if (d.acao === 'recusa') { expr('triste', 1.5); falar(d.motivo === 'sem energia' ? 'Estou cansado demais…' : d.motivo.startsWith('está zonzo') ? 'Ainda estou zonzo…' : 'Agora não…', 'triste'); }
  aprendiz.episodio('apontar', `apontar_${d.acao}`, `o doug apontou um lugar; ele ${d.motivo}`, 'douglas_feedback');
  salvarEstado();
}
function painelSensorV6(p){
 if(!visita||visita.mecanismos||visita.mundo.id==='M001')return;
 const habilitado=nivelDesenvolvimento()>=9&&!X.dormindo&&!X.hibernando&&!RJ.descansando(X)&&!porta.indo&&!porta.transitando&&!alvo&&!chegada;
 const v=visita,q=v.ultimaLeituraV6;
 p.insertAdjacentHTML('beforeend','<h3>Sensor de proximidade V6</h3><div class="dica">Oito raios horizontais a partir da posição atual, até 3 unidades. Primeiro envelope encontrado; não é reconhecimento visual nem prova de passagem livre. Disponível a partir do nível 9, parado.</div><button class="btn s" id="sensorV6Ler" '+(habilitado?'':'disabled')+'>Observar arredores</button>'+(q?'<div class="dica">'+q.raios.map(r=>esc(r.direcao)+': '+(r.hit?esc(r.hit.id)+' · '+r.hit.distancia.toFixed(3)+' u':'sem retorno')).join('<br>')+'</div>':''));
 p.querySelector('#sensorV6Ler').onclick=()=>{
  if(visita!==v||nivelDesenvolvimento()<9||X.dormindo||X.hibernando||RJ.descansando(X)||porta.indo||porta.transitando||alvo||chegada)return;
  const ocultas=new Set(v.mundo.pecas.filter(o=>v.grupo.userData.pecasPorId.get(o.id)?.visible===false).map(o=>o.id));
  const q=PX.observar(v.mundo,{x:pos.x/ESC_STUDIO,z:pos.y/ESC_STUDIO,y:v.chaoY/ESC_STUDIO},{ocultas});if(!q)return;
  v.ultimaLeituraV6=q;if(PX.guardar(X,q)){FL.resultado(v.fluxo,'sensor_proximidade',true,true);const msg='Sensor em '+v.mundo.nome+': '+q.raios.filter(r=>r.hit).length+' retornos em 8 direções.';registrar(X,msg);aprendiz.episodio('sensor_v6','proximidade_'+v.mundo.id,msg,'uso_programa');salvarEstado();}renderPainel();
 };
}
function painelStudio(p) {
  p.innerHTML = `<h3>Mundos de fora</h3><div class="dica">O XODÓ e a <b>Oficina</b> (onde você constrói terrenos e móveis) são programas separados, um não depende do outro. Aqui o XODÓ só <b>recebe</b> um mundo pronto: abra o arquivo .json que a Oficina salvou ou escolha um da biblioteca de mundos (se a pasta estiver no computador). O Xodó anda e desvia das peças; subir em plataformas altas ainda depende de uma física que não existe aqui.</div>
    <div class="linha"><input type="text" id="stBusca" placeholder="buscar mundo (ex.: labirinto, ilha, serpente)"></div><div class="linha"><select id="stLista" size="8" style="height:160px"><option>carregando…</option></select></div>
    <div class="linha"><label><input type="checkbox" id="stGratis" checked> modo ateliê (entrada grátis, sem gastar moedas)</label></div>
    <div class="linha"><button class="btn" id="stVisitar">🚪 Ir pela porta até este mundo</button><button class="btn s" id="stSair">🏠 Voltar pela porta</button></div>
    <div class="linha"><label class="btn s">📂 Abrir mundo da Oficina (.json)<input class="oculto" type="file" id="stArq" accept=".json,application/json"></label></div><div class="dica" id="stMsg">${visita ? 'Visitando: ' + esc(visita.mundo.nome) : ''}</div>`;
  painelSensorV6(p);
  let todos = []; const desenhar = () => { const t = $('#stBusca').value.toLowerCase(); const l = todos.filter(m => !t || (m.nome + ' ' + m.id).toLowerCase().includes(t)).slice(0, 250); $('#stLista').innerHTML = l.map(m => `<option value="${esc(m.id)}">${esc(m.nome)} · ${m.pecas ?? '?'} peças</option>`).join('') || '<option disabled>nenhum</option>'; };
  listarStudio().then(l => { todos = l; desenhar(); if (!visita) $('#stMsg').textContent = `${l.length} mundos encontrados.`; }).catch(e => { $('#stLista').innerHTML = '<option disabled>biblioteca de mundos indisponível</option>'; $('#stMsg').textContent = 'Não achei a biblioteca de mundos (' + e.message + '). Use "Abrir mundo da Oficina".'; });
  $('#stBusca').oninput = desenhar;
  $('#stVisitar').onclick = () => { const id = $('#stLista').value; if (!id || porta.transitando) return; if (visita) { $('#stMsg').textContent = 'Ele está num mundo: primeiro volte pela porta.'; return; } const w = todos.find(m => m.id === id) || { id, nome: id, dificuldade: 3, pecas: 0 }; const preco = $('#stGratis').checked ? 0 : RJ.precoMundo(w.dificuldade || 3, w.pecas || 0); $('#stMsg').textContent = 'Ele vai até a porta e atravessa…'; atravessar({ id, nome: w.nome, studio: true, preco }); };
  $('#stSair').onclick = () => { if (!visita) { $('#stMsg').textContent = 'Ele já está em casa.'; return; } voltarPelaPorta(); $('#stMsg').textContent = 'Ele está indo até a porta do mundo para voltar.'; };
  $('#stArq').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 6e6) { $('#stMsg').textContent = 'Arquivo grande demais (6 MB).'; return; } try { if (visita) { $('#stMsg').textContent = 'Ele está num mundo: primeiro volte pela porta.'; return; } const obj = JSON.parse(await f.text()), v = validarMundo(obj); if (!v.ok) { $('#stMsg').textContent = v.erro; return; } $('#stMsg').textContent = 'Ele vai até a porta e atravessa…'; atravessar({ obj, nome: v.mundo.nome, preco: 0 }); } catch (err) { $('#stMsg').textContent = 'Não consegui ler o arquivo: ' + err.message; } };
}

// ------------------------------------------------------------ habitat, móveis, planta baixa e portal aleatório
function painelHabitat(p) {
  const h = habitat(), atual = h.mundoAtual && MUNDOS.find(m => m.id === h.mundoAtual);
  const comodos = h.comodos.map(c => `<div class="hab-comodo ${c.fixo ? 'fixo' : ''}"><b>${esc(c.nome)}</b><small>${c.w} × ${c.h} · (${c.x}, ${c.z})${c.fixo ? ' · permanente' : ''}</small>${c.fixo ? '' : `<button class="mini" data-apagar-comodo="${esc(c.id)}">apagar</button>`}</div>`).join('');
  const moveis = MOVEIS.map(m => `<button class="cap" data-comprar="${m.id}">${m.emoji} ${esc(m.nome)}<small>${esc(m.interesse)} · adicionar à biblioteca</small></button>`).join('');
  const inv = h.inventario.map((id,i) => { const m=MOVEIS.find(q=>q.id===id); return m ? `<button class="chip" data-colocar="${i}">${m.emoji} ${esc(m.nome)}</button>` : ''; }).join('') || '<span class="dica">Biblioteca vazia.</span>';
  p.innerHTML = `<h3>Construir o habitat</h3><div class="dica">O quarto principal é fixo. A planta inteira cabe em 10 × 10. Cômodos, corredores e aberturas extras podem ser refeitos; o lugar onde o Xodó está não pode ser apagado.</div><div class="planta">${comodos}</div>
    <div class="linha"><input id="habNome" type="text" placeholder="nome do cômodo"><input id="habLarg" type="text" value="2" aria-label="largura"><input id="habAlt" type="text" value="2" aria-label="altura"><button class="btn s" id="habCriar">＋ Materializar</button></div>
    <h3>Aberturas e corredores</h3><div class="linha"><select id="portaA">${h.comodos.map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join('')}</select><select id="portaB">${h.comodos.map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join('')}</select><input id="portaL" type="text" value="1" aria-label="largura da abertura"><button class="btn s" id="habPorta">Abrir vão</button></div>
    <h3>Biblioteca e decoração</h3><div class="chips">${inv}</div><div class="grade moveis">${moveis}</div><div class="linha"><label class="btn s">🖼️ Desenho do piso<input class="oculto" type="file" id="habPiso" accept="image/*"></label></div>
    <h3>Porta especial de mundos</h3><div class="dica">A porta fica guardada nesta área e só se materializa quando você manda abrir — ela não aparece espalhada pelo quarto. O <b>mundo base</b> (M001 e três destinos de comida) é sempre grátis. Os outros mundos são sorteados: gire o dado de 100 lados e o número revela o mundo, o nome e o preço. A ida é paga; a volta é grátis. Os mundos são difíceis de verdade e escondem tesouros maiores quanto mais caros forem.</div><div class="grade"><button class="cap" data-mundo-gratis="M001">Mundo Free M001<small>grátis · trabalho inicial</small></button><button class="cap" data-mundo-gratis="m2_0">🎣 Ilha de pesca<small>grátis · comida e peixes</small></button><button class="cap" data-mundo-gratis="m4_0">🍬 Fábrica de doces<small>grátis · comida e ingredientes</small></button><button class="cap" data-mundo-gratis="m0_0">🌿 Jardim suspenso<small>grátis · frutas e sementes</small></button></div><button class="btn" id="habPortal">🚪 Abrir a porta e ir até a alavanca</button><div class="dica">A alavanca fica ao lado da porta do quarto: ele precisa ir até lá para puxar.</div>${atual ? `<div class="mundo-atual"><b>${atual.emoji} ${esc(atual.nome)}</b><small>${esc(atual.elementos.join(' · '))} · perigo ${atual.perigo}/3 · semente ${atual.semente}</small></div>` : ''}
    <h3>Regras físicas ativas</h3><div class="grade"><div class="cap">✋ Agarrar e lançar<small>impacto forte quebra; objetos sólidos empurram vizinhos</small></div><div class="cap">🔨 Martelo<small>conserta itens marcados como quebrados</small></div><div class="cap">🧹 Limpeza<small>remove sujeira e manchas das paredes</small></div><div class="cap">👁️ Atenção<small>dois toques no chão chamam o olhar, sem obrigar o Xodó a ir</small></div></div><div class="dica" id="habMsg"></div>`;
  const msg=t=>{ $('#habMsg').textContent=t; salvarEstado(); };
  $('#habCriar').onclick=()=>{ const r=adicionarComodo(h,{nome:$('#habNome').value||'Cômodo novo',w:+$('#habLarg').value,altura:+$('#habAlt').value,x:Math.min(4,h.comodos.length%5),z:Math.min(4,Math.floor(h.comodos.length/5))}); if(r.habitat)X.habitat=r.habitat; msg(r.texto); renderPainel(); };
  $('#habPorta').onclick=()=>{ const r=ligarComodos(h,$('#portaA').value,$('#portaB').value,+$('#portaL').value); if(r.habitat)X.habitat=r.habitat; msg(r.texto); renderPainel(); };
  p.querySelectorAll('[data-apagar-comodo]').forEach(b=>b.onclick=()=>{const r=removerComodo(h,b.dataset.apagarComodo,'principal');if(r.habitat)X.habitat=r.habitat;msg(r.texto);renderPainel();});
  p.querySelectorAll('[data-comprar]').forEach(b=>b.onclick=()=>{const r=comprarMovel(h,b.dataset.comprar);if(r.habitat)X.habitat=r.habitat;msg(r.texto);renderPainel();});
  p.querySelectorAll('[data-colocar]').forEach(b=>b.onclick=()=>{const id=h.inventario[+b.dataset.colocar],r=colocarMovel(h,id,'principal');if(r.habitat)X.habitat=r.habitat;msg(r.texto);renderPainel();});
  const entrarMundo=m=>{if(RJ.descansando(X))return msg(`Ele está zonzo: descansa mais ${RJ.minutosDeDescanso(X)} min antes de sair.`);X.sessaoMundo={itens:{}};h.mundoAtual=m.id;if(!h.mundosVisitados.includes(m.id))h.mundosVisitados.push(m.id);X.habitat=h;registrar(X,`Entrou no mundo ${m.nome}.`);falar(`A porta abriu para ${m.nome}!`,'surpreso');renderPainel();salvarEstado();studioParaMundoDaPorta(m);};
  p.querySelectorAll('[data-mundo-gratis]').forEach(b=>b.onclick=()=>{ if(visita)return msg('Ele está num mundo: primeiro volte pela porta.'); if(RJ.descansando(X))return msg(`Ele está zonzo: descansa mais ${RJ.minutosDeDescanso(X)} min.`); if(b.dataset.mundoGratis==='M001')return atravessar({id:'M001',nome:'Mundo Free M001',obj:M001.mundoM001(),preco:0});const m=MUNDOS.find(q=>q.id===b.dataset.mundoGratis); if(m)atravessar({id:m.id,nome:m.nome,studio:false,preco:0}); });
  $('#habPortal').onclick=async()=>{if(visita)return msg('Ele está num mundo: primeiro volte pela porta.');if(porta.transitando||evoluindo||MV6.emServico(X)||X.estagio==='ovo')return; if(RJ.descansando(X))return msg(`Ele está zonzo: descansa mais ${RJ.minutosDeDescanso(X)} min antes de sair.`);const dono=X,id=++porta.uiId;if(!porta.aberta){porta.aberta=true;await quarto.abrirPortal();if(X!==dono||id!==porta.uiId||!porta.aberta||porta.transitando)return;quarto.mostrarAlavanca(true);} irAtePorta(()=>painelAlavanca()); };
  $('#habPiso').onchange=e=>{const f=e.target.files?.[0];if(!f||f.size>1_400_000)return msg('Use uma imagem de até 1,4 MB.');const rd=new FileReader();rd.onload=()=>{h.decoracaoChao=String(rd.result);X.habitat=h;msg('Desenho do piso guardado.');};rd.readAsDataURL(f);};
}

function aoConsertar(id) { const h=habitat(), r=consertar(h,id); X.habitat=r.habitat||h; falar(r.texto,r.ok?'feliz':'neutro'); salvarEstado(); }

// ------------------------------------------------------------ painéis
function barra(nome, v, cor) { return `<div class="nec"><span>${nome}</span><div class="barra"><i style="width:${Math.round(v)}%;${cor ? 'background:' + cor : ''}"></i></div><b>${Math.round(v)}</b></div>`; }
function idadeTexto(min) { if (min < 60) return `${Math.floor(min)} min`; if (min < 1440) return `${Math.floor(min / 60)} h ${Math.floor(min % 60)} min`; return `${Math.floor(min / 1440)} dias ${Math.floor((min % 1440) / 60)} h`; }
function renderLateral() {
  if (!X) return; const F = FORMAS[X.forma];
  document.body.classList.toggle('inicio-ovo',X.estagio==='ovo');
  $('#nomeXodo').textContent = X.nome; $('#formaXodo').textContent = `${F.nome} · ${NOME_ESTAGIO[X.estagio]} · geração ${X.geracao}`;
  $('#hudEstagio').textContent = `${F.nome} (${NOME_ESTAGIO[X.estagio]})`;
  const al = X.hibernando ? '😴 Hibernando por falta de cuidado: faça carinho e dê comida para ele acordar.' : X.alerta ? { fome: '🍔 Está com fome!', tristeza: '💔 Está triste, quer atenção!', luz: '💡 Quer dormir: apague a luz.', doente: '🤒 Está doente: dê remédio.' }[X.alerta] : X.manha ? '📣 Está chamando… será manha? (bronca ou atender)' : (X.cocos ? `🧹 ${X.cocos} sujeirinha(s) para limpar.` : '');
  $('#alerta').innerHTML = (al ? `<div class="alerta">${esc(al)}</div>` : '') + (RJ.descansando(X) ? `<div class="alerta">😵‍💫 Zonzo e abatido: precisa descansar mais ${RJ.minutosDeDescanso(X)} min.</div>` : '');
  const n = X.n, nv=nivelDesenvolvimento(), c=X.competencias||{}; atualizarDesbloqueios();renderArvore({X,n:nv,limites:NIVEL_ABA,aba:abaAtual,irPara});
  let necessidades = barra('Vida física', c.integridade??100,(c.integridade??100)<35?'#ef6666':'#8ed1a7') + barra('Energia', n.energia) + (nv===0 ? barra('Incubação', Math.min(100,X.minutosEstagio/Math.max(1,DURACAO_MIN.ovo)*100)) + barra('Vínculo', c.vinculo||1) : '');
  if(nv>=1) necessidades += barra('Alegria',n.alegria)+barra('Higiene',n.higiene)+barra('Sono',n.sono)+barra('Saúde',n.saude,n.saude<40?'#f87171':'');
  if(nv>=4) necessidades += barra('Disciplina',n.disciplina,'#a78bfa')+barra('Peso',n.peso,n.peso>60?'#f59e0b':'#94a3b8')+`<h3>Atributos</h3>`+barra('Força',Math.min(100,X.atrib.forca),'#e8a0a0')+barra('Agilidade',Math.min(100,X.atrib.agil),'#a0d0e8')+barra('Vida',Math.min(100,X.atrib.vida),'#a0e8b8');
  if(nv>=13) necessidades += `<h3>Desenvolvimento</h3>`+barra('Inteligência',c.inteligencia||0,'#9fc6d4')+barra('Curiosidade',c.curiosidade||0,'#e8cf96')+barra('Criatividade',c.criatividade||0,'#e7a9c3')+barra('Autonomia',c.autonomia||0,'#9fd4b4')+`<p class="dica">Nível ${nv} · 🪙 ${X.economia?.moedas||0}</p>`;
  if (nv >= 9 && X.estagio !== 'ovo') { sincronizarPecasAtivas(); necessidades += '<h3>Peças do corpo</h3>' + RJ.resumoDesgaste(X).map(q => barra(`${q.peca} · ${q.estado}`, q.vida, q.vida <= 10 ? '#ef6666' : q.vida <= 25 ? '#f0c070' : '#8ed1a7')).join(''); }
  $('#necessidades').innerHTML = necessidades;
  const falta = Math.max(0, DURACAO_MIN[X.estagio] - X.minutosEstagio);
  $('#vida').innerHTML = `<p>Idade: ${idadeTexto(X.minutosVida)}</p><p>Neste estágio: ${idadeTexto(X.minutosEstagio)}${Number.isFinite(falta) ? ` (pode evoluir em ${idadeTexto(falta)})` : ''}</p><p>Erros de cuidado: ${X.c.erros} (vida: ${X.vida.erros})</p><p>Treinos ${X.c.treinos} · batalhas ${X.c.batalhas} (${X.c.vitorias} vitórias)</p><p>Carinhos ${X.c.carinhos} · conversas ${X.c.conversas} · palavras ${X.vocabulario.length}</p>${X.dormindo ? '<p>💤 dormindo</p>' : ''}`;
  $('#stIdade').textContent = `idade ${idadeTexto(X.minutosVida)}`;
  renderBolsa();
}
function irPara(a) {estacaoM001?.fechar(); const req=NIVEL_ABA[a]||0,n=nivelDesenvolvimento(); if(n<req){falar(`Isso desbloqueia no nível ${req}. Eu ainda estou no nível ${n}.`,'neutro');return;} abaAtual = a; document.querySelectorAll('#fita .b').forEach(b => b.classList.toggle('on', b.dataset.aba === a)); renderPainel(); }
document.querySelectorAll('#fita .b').forEach(b => b.onclick = () => irPara(b.dataset.aba));
let jogo = null;
function renderPainel() {
  const p = $('#painel'); if (!X) return;
  if(X.estagio==='ovo'){
    const inicio=X.inicio||{},pronto=inicio.acariciou&&inicio.alimentou;
    p.innerHTML='<div class="inicio-guia"><small>PRIMEIROS CUIDADOS</small><h2>'+(!inicio.acariciou?'1. Faça carinho na cápsula':!inicio.alimentou?'2. Alimente a cápsula':'Pronta para eclodir')+'</h2>'+(!inicio.acariciou?'<p>Toque suavemente na casca. Ela vai reconhecer o cuidador.</p>'+(SAVE_V7?'<button class="btn inicio-acao" id="inicioCarinhoV7">🤗 Fazer carinho</button>':''):!inicio.alimentou?'<p>Coloque a única barra de bateria perto do ovo e encoste nela.</p><button class="btn inicio-acao" id="inicioComida">🔋 Colocar barra de bateria</button>':'<p>A cápsula está se preparando para nascer.</p>')+'<div class="inicio-progresso"><i style="width:'+((Number(!!inicio.acariciou)+Number(!!inicio.alimentou))*50)+'%"></i></div></div>';
    const bc=$('#inicioCarinhoV7');if(bc)bc.onclick=()=>cuidar('carinho');
    const b=$('#inicioComida');if(b){
      const bateria=SAVE_V7?[...comidasNoChao.values()].find(i=>i.id==='bateria'):null;
      if(bateria){b.textContent=alimentando?'Alimentando…':'🔋 Oferecer bateria à cápsula';b.disabled=alimentando;b.onclick=()=>tentarComerItem(bateria.oid);}
      else{b.disabled=!(X.inventarioComida?.bateria>0)||alimentando;b.onclick=()=>{if(comerCardapio('bateria')&&SAVE_V7)renderPainel();};}
    }
    return;
  }
  if (abaAtual === 'cuidar') {
    const B = (id, txt, dica) => `<button class="cap" data-c="${id}">${txt}<small>${dica}</small></button>`;
    p.innerHTML = `<h3>Cuidar do ${esc(X.nome)}</h3><div class="grade">
      ${B('oleo', '🛢️ Óleo', 'saúde e juntas lisas')}${B('limpar', '🧹 Limpar', 'tira a sujeira')}
      ${B('luz', X.luzApagada ? '💡 Acender a luz' : '🌙 Apagar a luz', 'para dormir à noite')}${B('remedio', `💊 Remédio ×${X.inventarioRemedios?.kit||0}`, 'quando estiver doente; encontre mais nos mundos')}${B('carinho', '🤗 Carinho', 'ou clique nele')}${B('acordar', '⏰ Acordar', 'deixa ele ranzinza')}
      ${B('bronca', '😠 Bronca', 'só quando for manha')}${B('atender', '📣 Atender o chamado', 'mima um pouco')}</div>
      <div class="dica">Sem cuidado ele hiberna. Impactos físicos fortes reduzem a integridade; se ela zerar, esta vida termina e uma cápsula nova começa sem as memórias anteriores.</div>
      ${podeEvoluir(X) ? '<div class="alerta" style="background:rgba(255,211,107,.2);border-color:#ffd36b">✨ Ele está pronto para evoluir! Veja a aba Evolução.</div>' : ''}`;
    p.insertAdjacentHTML('beforeend', `<h3>Inventário de comida</h3><div class="dica">Você começa com poucas unidades. Depois, só conquista mais vencendo desafios pela porta dos mundos.</div><div class="linha"><input type="text" id="cardBusca" placeholder="buscar no inventário" value="${esc(cardBusca)}"></div><div class="chips" id="cardCats"></div><div class="grade" id="cardGrade"></div>`);
    $('#cardBusca').oninput = e => { cardBusca = e.target.value; desenharCardapio(); }; desenharCardapio();
    if(SAVE_V7&&X.estagio==='bebe'&&!visita){p.insertAdjacentHTML('afterbegin','<button class="btn inicio-acao" id="inicioPortaV7">🚪 Porta dos mundos</button>');$('#inicioPortaV7').onclick=()=>cliqueNaPorta();}
    if(nivelDesenvolvimento()>=8){const le=livrosEstado();p.insertAdjacentHTML('beforeend',`<h3>Estante de conhecimento</h3><div class="dica">Livros são pacotes de pré-conhecimento. Depois da leitura, o assunto é incorporado ao grafo do XODÓ e registrado no diário pessoal.</div><div class="chips">${le.inventario.map(id=>{const l=LIVROS.find(q=>q.id===id);return l?`<button class="chip" data-ler-livro="${id}">${l.emoji} ler ${esc(l.nome)}</button>`:''}).join('')||'<span class="dica">Nenhum livro aguardando leitura.</span>'}</div><div class="grade">${LIVROS.filter(l=>!le.lidos.includes(l.id)&&!le.inventario.includes(l.id)).map(l=>`<button class="cap" data-comprar-livro="${l.id}">${l.emoji} ${esc(l.nome)}<small>${esc(l.tema)} · 🪙 ${l.preco}</small></button>`).join('')}</div><div class="dica">Lidos: ${le.lidos.length} · temas: ${Object.entries(le.conhecimento).map(([k,v])=>`${esc(k)} ${v}`).join(', ')||'nenhum'}</div>`);p.querySelectorAll('[data-ler-livro]').forEach(b=>b.onclick=()=>{lerLivro(b.dataset.lerLivro);renderPainel();});p.querySelectorAll('[data-comprar-livro]').forEach(b=>b.onclick=()=>{const l=LIVROS.find(q=>q.id===b.dataset.comprarLivro);if(X.economia.moedas<l.preco)return falar('Ainda faltam moedas para esse livro.','triste');X.economia.moedas-=l.preco;ganharLivro(l.id,'loja');renderPainel();salvarEstado();});}
    p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => cuidar(b.dataset.c));
  } else if (abaAtual === 'brincar') {
    p.innerHTML = `<h3>Brincar e treinar</h3>
      <div class="jogo"><b>Lado certo</b><div class="dica">Ele vai olhar para um lado. Adivinhe qual! (5 rodadas)</div><div class="linha"><button class="btn s" data-lado="-1">⬅ Esquerda</button><button class="btn s" data-lado="1">Direita ➡</button><span id="placarLado"></span></div></div>
      <div class="jogo"><b>Treino de força</b><div class="dica">Pare a barrinha na faixa verde.</div><div class="forca"><i id="cursor" style="left:0"></i></div><div class="linha"><button class="btn" id="bForca">Começar / Parar</button></div></div>
      <div class="jogo"><b>Batalha</b><div class="dica">Contra um Xodó rival. Força vem dos treinos, da disciplina e da saúde. Vitórias contam para a evolução.</div><button class="btn" id="bBatalha">⚔ Batalhar</button></div>
      <div class="jogo"><b>Treino do dia</b><div class="dica" id="diaTreino"></div><div class="grade">${Object.entries(TREINOS).map(([k, t]) => `<button class="cap" data-treino="${k}">${t.emoji} ${t.nome}<small>sobe ${t.sobe}, baixa ${t.desce}</small></button>`).join('')}</div></div>
      <div class="jogo"><b>Passear (explorar áreas)</b><div class="dica">Ele sai, acha comida e às vezes esbarra com um bichinho selvagem (a luta usa os atributos dele). As comidas aparecem no quarto: ele pode perceber sozinho e ir buscar, ou você clica rápido. Se ninguém pegar, some.</div><div class="grade">${Object.entries(AREAS).map(([k, ar]) => `<button class="cap" data-passeio="${k}">${ar.emoji} ${esc(ar.nome)}<small>acha: ${esc(ar.cats.join(', '))}</small></button>`).join('')}</div></div>
      <div class="jogo"><b>Dançar</b><button class="btn s" id="bDancar">💃 Música!</button></div>`;
    let rodada = 0, acertos = 0;
    p.querySelectorAll('[data-lado]').forEach(b => b.onclick = () => {
      if (X.estagio === 'ovo') return falar('A cápsula ainda não abriu.', 'sono');
      const ele = Math.random() < 0.5 ? -1 : 1, palpite = +b.dataset.lado; rodada++;
      const J = modelo.userData.J; if (J.tronco) J.tronco.rotation.y = ele * 0.7; setTimeout(() => { if (J.tronco) J.tronco.rotation.y = 0; }, 900);
      if (ele === palpite) { acertos++; voz.bipes('feliz'); expr('feliz', 1); } else { voz.bipes('triste'); expr('desconfiado', 1); }
      $('#placarLado').textContent = `rodada ${rodada}/5 · acertos ${acertos}`;
      if (rodada >= 5) { const r = brincar(X, acertos >= 3); emocao.evento(r.evento || 'brincar'); falar(r.texto, r.emocao); ultimoEp = aprendiz.episodio(`${X.estagio}_brincar`, 'lado_certo', `acertos ${acertos}/5`); rodada = 0; acertos = 0; renderLateral(); }
    });
    let anima = null, posF = 0, dir = 1;
    $('#bForca').onclick = () => {
      if (anima) { cancelAnimationFrame(anima); anima = null; const r = treinar(X, posF >= 60 && posF <= 80 ? 1 : 0.3); falar(r.texto, r.emocao); if (r.evento) emocao.evento(r.evento); ultimoEp = aprendiz.episodio(`${X.estagio}_treino`, 'treino_forca', `parou em ${Math.round(posF)}%`, 'uso_programa', regraTreino(posF, r)); renderLateral(); return; }
      const passo = () => { posF += dir * 1.6; if (posF > 100 || posF < 0) dir *= -1; $('#cursor').style.left = `calc(${Math.max(0, Math.min(100, posF))}% - 3px)`; anima = requestAnimationFrame(passo); }; passo();
    };
    { const dia = DIA_DE[new Date().getDay()]; $('#diaTreino').textContent = `Hoje é dia de ${dia === 'livre' ? 'treino livre (qualquer um rende normal)' : TREINOS[dia].nome + ' (rende +50%)'}. O treino favorito dele é ${TREINOS[X.treinoFav].nome}; o objetivo de vida é ser ${({ forte: 'o mais forte', rapido: 'o mais rápido', saudavel: 'o mais saudável', curtir: 'só curtir a vida' })[X.objetivo]}.`; }
    p.querySelectorAll('[data-treino]').forEach(b => b.onclick = () => { const r = treinarAtributo(X, b.dataset.treino); if (r.ok) { emocao.evento('vitoria', 0.4); ultimoEp = aprendiz.episodio(`${X.estagio}_treino_dia`, `treino_${b.dataset.treino}`, r.texto, 'uso_programa', [{ nome: `regra_treino_${b.dataset.treino}_${r.dia}`, tipo: 'regra', camada: 'regras', texto: `Regra medida: ${r.texto} (dia ${r.dia}).` }]); registrar(X, r.texto); } falar(r.texto, r.ok ? 'determinado' : 'triste'); renderLateral(); });
    p.querySelectorAll('[data-passeio]').forEach(b => b.onclick = () => passear(b.dataset.passeio));
    $('#bBatalha').onclick = async () => {
      const r = batalhar(X); if (!r.ok) return falar(r.texto, r.emocao);
      await animarLuta('Xodó rival', '👾', r.evento === 'vitoria');
      emocao.evento(r.evento); falar(r.texto, r.emocao); ultimoEp = aprendiz.episodio(`${X.estagio}_batalha`, r.evento, r.texto, 'uso_programa', regraBatalha(X, r)); renderLateral();
    };
    $('#bDancar').onclick = () => { if (X.dormindo) return falar('Zzz…', 'sono'); voz.musica(6); emocao.evento('musica'); expr('musica', 6); const r = brincar(X, true); renderLateral(); dancando = performance.now() + 6000; ultimoEp = aprendiz.episodio(`${X.estagio}_musica`, 'dancar', 'dança'); falar('Solta o som!', 'musica'); };
  } else if (abaAtual === 'conversar') {
    p.innerHTML = `<h3>Conversar</h3><div class="chat" id="chat"></div><div class="linha"><input type="text" id="txt" placeholder="Fale com ele (ele aprende as palavras que você usa)"></div>
      <div class="dica">Ovo: não fala. Bebê: "bip" e "mã". Criança: repete palavras que aprendeu com você. Jovem em diante: conversa de verdade (e aprende "quando eu disser X, responda Y"). Sem modelo de fora: as respostas vêm das intenções, do que você ensinou e dos pesos aprendidos.</div>
      <h3>Palavras que ele conhece (${X.vocabulario.length})</h3><div class="log">${esc(X.vocabulario.slice(-120).join(', '))}</div>`;
    const t = $('#txt'); t.focus();
    t.onkeydown = e => { if (e.key !== 'Enter' || !t.value.trim()) return; const txt = t.value; t.value = '';
      $('#chat').insertAdjacentHTML('beforeend', `<div class="m eu">${esc(txt)}</div>`);
      const novas = aprenderPalavras(X, txt); emocao.evento('conversa'); marcarDiaCuidado(X);
      const r = conversa.responder(txt); ultimoEp = aprendiz.episodio(`conversa_${X.estagio}_${r.intencao}`, r.intencao, txt);
      if (novas && X.estagio !== 'ovo') registrar(X, `aprendeu ${novas} palavra(s) nova(s)`);
      falar(r.texto, r.emocao); renderLateral(); };
  } else if (abaAtual === 'evolucao') {
    const prox = proximaForma(X);
    const indice=ESTAGIOS.indexOf(X.estagio),proximoEstagio=indice>=0&&indice<ESTAGIOS.length-1?ESTAGIOS[indice+1]:null;
    p.innerHTML = `<h3>Evolução</h3><div class="evol-resumo"><div class="evol-cartao"><small>ESTÁGIO ATUAL</small><b>${esc(NOME_ESTAGIO[X.estagio])}</b><span>${esc(FORMAS[X.forma].nome)}</span></div><div class="evol-seta">→</div><div class="evol-cartao"><small>PRÓXIMO ESTÁGIO</small><b>${proximoEstagio?esc(NOME_ESTAGIO[proximoEstagio]):'Completo'}</b><span>${proximoEstagio?'A forma será descoberta quando evoluir.':'Chegou ao último estágio.'}</span></div></div><div class="texto">
      <p>${estadoEvolucao(X).texto}</p>
      <p class="dica">A forma exata do próximo estágio não é mostrada antes da evolução. Ela depende de como você cuidou, ensinou e brincou com o XODÓ.</p></div>
      ${podeEvoluir(X) ? '<button class="btn" id="bEvoluir">✨ Evoluir agora</button>' : ''}`;
    $('#bEvoluir')?.addEventListener('click', fazerEvolucao);montarMapaEvolucao(p,X);adicionarCatalogo(p,'marcos',nivelDesenvolvimento());
  } else if (abaAtual === 'diario') {
    p.innerHTML = `<h3>Diário</h3><div class="log" style="max-height:none">${X.diario.slice(-150).reverse().map(d => `${new Date(d.t).toLocaleString('pt-BR')}  ${esc(d.texto)}`).join('\n') || '(vazio)'}</div>`;
  } else if (abaAtual === 'objetos') {
    painelObjetos(p);
  } else if (abaAtual === 'mundo') {
    painelMundo(p);adicionarCatalogo(p,'mundos');
  } else if (abaAtual === 'trabalho') {
    const seq=Array.from({length:4},()=>1+Math.floor(Math.random()*6)), op=[...seq].sort(()=>Math.random()-.5);
    p.innerHTML=`<h3>Trabalho</h3><div class="dica">Desbloqueado só quando o XODÓ já desenvolveu autonomia. Memorize a sequência e monte-a na ordem certa. O pagamento segue o Livro Mestre (acertos × qualidade × disposição): não paga duas vezes o mesmo pedido e cada trabalho gasta energia.</div><div class="jogo"><b>Pedido da oficina</b><p id="trabModelo" style="font-size:26px;letter-spacing:12px">${seq.join(' ')}</p><div class="linha" id="trabPecas">${op.map((n,i)=>`<button class="btn s" data-peca="${n}" data-i="${i}">${n}</button>`).join('')}</div><p id="trabFeito" style="font-size:26px"></p><button class="btn" id="trabEntregar">Entregar trabalho</button><div class="dica" id="trabMsg"></div></div>`;
    let resp=[];setTimeout(()=>{const m=$('#trabModelo');if(m)m.textContent='? ? ? ?';},2200);p.querySelectorAll('[data-peca]').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.disabled=true;resp.push(+b.dataset.peca);$('#trabFeito').textContent=resp.join(' ');});$('#trabEntregar').onclick=()=>{if(resp.length!==4)return $('#trabMsg').textContent='Use as quatro peças.';const ac=resp.filter((n,i)=>n===seq[i]).length,rt=RJ.concluirTrabalho(X,{chave:'seq_'+seq.join(''),N:ac,total:4});if(!rt.ok)return $('#trabMsg').textContent=rt.texto;$('#trabEntregar').disabled=true;registrar(X,`Trabalho concluído: ${ac}/4, ganhou ${rt.ganho} moedas.`);$('#trabMsg').textContent=`${ac}/4 corretos · ganhou 🪙 ${rt.ganho}${rt.repetido?' (esse pedido já tinha sido pago)':''} · gastou ${RJ.TRABALHO_ENERGIA} de energia. Saldo: ${X.economia.moedas}`;salvarEstado();};
  } else if (abaAtual === 'habitat') {
    painelHabitat(p);
  } else if (abaAtual === 'studio') {
    painelStudio(p);
  } else if (abaAtual === 'roupas') {
    painelRoupas(p);
  } else if (abaAtual === 'ajustes') {
    p.innerHTML = `<h3>Ajustes</h3><div class="linha"><label>nome</label><input type="text" id="nome" value="${esc(X.nome)}"></div>
      <div class="linha"><label>tempo</label><div class="chips">${[[1, 'real'], [60, '×60 (teste)'], [600, '×600 (teste)']].map(([v, n]) => `<span class="chip ${fatorTempo === v ? 'on' : ''}" data-t="${v}">${n}</span>`).join('')}</div></div>
      <div class="dica">Tempo acelerado é só para testar: com ele, 1 minuto vale 1 hora (×60) ou 10 horas (×600).</div>
      <h3>Memória e recomeço</h3><div class="dica">A morte não apaga o aprendizado: ele volta ao quarto, perde o que pegou no mundo e descansa. Aqui ficam as duas formas de apagar de propósito. <b>Desfazer</b> volta ao último ponto do aprendizado (um ponto a cada ~10 min, até 5), útil se ele ficou "rebelde". <b>Apagar tudo</b> zera o conhecimento dele (cérebro, atenção, emoção e conversa do jogo).</div>
      <button class="btn s" id="bDesfazer">↩ Desfazer o último aprendizado (${anelPontos.length} ponto${anelPontos.length === 1 ? '' : 's'})</button> <button class="btn s" id="bApagarTudo">🗑 Apagar todo o conhecimento…</button><div id="resetBox" class="dica"></div>
      <h3>Corpo de robô</h3><div class="dica">O XODÓ é o robô no estágio infantil. Este botão grava uma ficha (nome, forma, personalidade e palavras dele) para o corpo da ROBOFICINA nascer com a história dele. Não muda nada no bichinho.</div><button class="btn s" id="bFicha">Gerar ficha para a ROBOFICINA</button><div class="dica" id="fichaMsg"></div>
      <h3>Pasta</h3><button class="btn s" id="bPasta">Abrir pasta dos dados</button>`;
    $('#bFicha').onclick = async () => { try { const f = fichaRobo(X); const nomeArq = 'ponte_roboficina/ficha_' + (X.nome.normalize('NFD').replace(/[^A-Za-z0-9]/g, '') || 'xodo') + '.json';
      const r = await api('/api/salvar', { caminho: nomeArq, texto: JSON.stringify(f, null, 1) }); $('#fichaMsg').textContent = 'Ficha salva: ' + r.salvo; registrar(X, 'gerou a ficha para o corpo de robô (' + f.fase_do_robo + ')'); }
      catch (e) { $('#fichaMsg').textContent = 'Não salvou: ' + e.message; } };
    $('#nome').onchange = e => { X.nome = e.target.value.slice(0, 24) || 'Xodó'; conversa.nome = X.nome; renderLateral(); salvarEstado(); };
    p.querySelectorAll('[data-t]').forEach(c => c.onclick = () => { fatorTempo = +c.dataset.t; $('#hudTempo').textContent = fatorTempo === 1 ? 'tempo real' : `tempo ×${fatorTempo} (teste)`; renderPainel(); });
    $('#bDesfazer').onclick = () => { const d = RJ.desfazerUltimo(anelPontos); if (!d.ok) { $('#resetBox').textContent = d.texto; return; } if (!confirm('Voltar o aprendizado dele ao ponto de ' + new Date(d.ponto.t).toLocaleTimeString('pt-BR') + '? O que ele aprendeu depois desse horário será esquecido.')) return;
      const sn = d.ponto.snap; try { cerebro.importar(sn.cerebro); atencao.importar(sn.atencao); emocao.importar(sn.emocao); conversa.importar(sn.conversa); } catch (e) { $('#resetBox').textContent = 'Não consegui restaurar esse ponto: ' + e.message; return; }
      anelPontos = d.anel; api('/api/estado/gravar', { slot: 'xodo_pontos', estado: { anel: anelPontos } }).catch(() => {}); registrar(X, 'Desfez o último aprendizado (voltou a um ponto anterior).'); salvarEstado(); falar('Voltei a como eu pensava antes.', 'neutro'); renderPainel(); };
    $('#bApagarTudo').onclick = () => { if (!confirm(RJ.PERGUNTA_RESET)) return; $('#resetBox').innerHTML = 'Para confirmar, escreva <b>APAGAR</b>: <input id="resetPalavra" type="text" style="width:90px"> <button class="btn s" id="bApagarOk">Apagar de vez</button><div id="resetErro"></div>';
      $('#bApagarOk').onclick = () => { const r = RJ.resetTotal(X, novoXodo, { confirmou1: true, palavra: $('#resetPalavra').value }); if (!r.ok) { $('#resetErro').textContent = r.texto; return; } const nome = X.nome; cancelarIdaV6(); X = r.X; cerebro = new Cerebro(); atencao = new Atencao(); emocao = new MotorEmocional('brincalhao'); conversa = new Conversa(nome); conversa.aprendiz = aprendiz; for(const spec of meus){const o=quarto.objs.get(spec.id);if(o){quarto.raiz.remove(o.grupo);quarto.objs.delete(spec.id);}} meus = []; salvarObjetos(); anelPontos = []; if (visita) sairMundoStudio(true); pos.set(0, 0); alvo = null; chegada=null; achados=[]; comidasNoChao.clear(); inter?.cancelarManipulacao(); quarto.reiniciarAmbiente(); trocarModelo(); api('/api/estado/gravar', { slot: 'xodo_pontos', estado: { anel: [] } }).catch(() => {}); salvarEstado(); renderPainel(); falar('Tudo apagado. Estou começando do zero.', 'sono'); }; };
    $('#bPasta').onclick = () => api('/api/abrir_pasta', { qual: 'dados' });
  } else if (abaAtual === 'ajuda') {
    p.innerHTML = `<h3>Como funciona</h3><div class="texto"><p>O XODÓ é um bichinho robô que nasce de uma cápsula e evolui por 7 estágios (Ovo, Bebê, Criança, Jovem, Adulto, Mestre, Lenda), com ${Object.keys(FORMAS).length} formas diferentes. A forma depende de como você cuida: carinho, treino, batalhas, conversa e erros de cuidado (ideia do V-Pet Digimon).</p>
      <p>Ele pode viver meses, mas tem integridade física: arremessos e impactos extremos podem encerrar a vida. Fechar o programa apenas coloca o XODÓ em modo soneca.</p>
      <p>Ele aprende: as palavras que você usa entram no vocabulário dele; 👍/👎 ensinam do que você gosta; tudo fica no grafo do programa (E:\\NERAEL_GEP\\xodo.gep.sqlite), no formato do cérebro do Nerael, sem modelo de fora.</p>
      <p>Clique nele para fazer carinho. Arraste o fundo para girar a câmera.</p></div>`;
  }
}


// ------------------------------------------------------------ aba Objetos: criar, desenhar, importar e ver o que ele aprendeu
function painelObjetos(p) {
  const prev = o => { const q = cerebro.prever(o); return Object.entries(q).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2).map(([k, v]) => `${nomeNec[k]} ${v > 0 ? '+' : ''}${v.toFixed(1)}`).join(', '); };
  const err = cerebro.erroRecente(20), err0 = cerebro.erro[0];
  p.innerHTML = `<h3>Criar um objeto</h3><div class="dica">O Xodó não sabe o que o objeto faz: ele prevê, testa e corrige o palpite (aprendizado dele, sem modelo de fora).</div>
    <div class="linha"><label>forma</label><select id="oForma">${FORMAS_PRONTAS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
    <div class="linha"><label>tamanho</label><input type="range" id="oTam" min="0" max="100" value="45"></div>
    <div class="linha"><label>cor</label><input type="color" id="oCor" value="#ffb3d1" style="width:56px;height:30px"><input type="text" id="oNome" placeholder="nome do objeto" maxlength="24"></div>
    <button class="btn" id="oCriar">Colocar no quarto</button>
    <h3>Ateliê 3D</h3><div class="dica">Faça várias partes independentes. Use formas, selecione e mova, apague uma camada, desfaça/refaça e ajuste a profundidade antes de inserir.</div>
    <div class="linha" id="oFerr"><button class="btn s on" data-ferr="livre">✏ Livre</button><button class="btn s" data-ferr="linha">╱ Linha</button><button class="btn s" data-ferr="retangulo">▭ Cubo</button><button class="btn s" data-ferr="elipse">◯ Cilindro</button><button class="btn s" data-ferr="selecionar">↔ Mover</button><button class="btn s" data-ferr="apagar">⌫ Apagar</button></div>
    <canvas id="oTela" width="520" height="340" style="width:100%;max-width:520px;border-radius:12px;background:#fff7ec;touch-action:none;border:1px solid var(--borda)"></canvas>
    <div class="linha"><button class="btn s" id="oUndo">↶ Desfazer</button><button class="btn s" id="oRedo">↷ Refazer</button><button class="btn s" id="oLimpa">Limpar tudo</button></div>
    <div class="linha"><label>profundidade</label><input type="range" id="oProf" min="8" max="100" value="35"><span id="oProfV">35%</span></div>
    <div class="linha"><canvas id="oPrev" width="220" height="150" style="width:220px;border-radius:10px;background:#211729"></canvas><div><b>Prévia 3D</b><div class="dica" id="oCamadas">Nenhuma camada</div></div></div>
    <button class="btn" id="oDesenho">Inserir objeto 3D no quarto</button>
    <h3>Importar um arquivo 3D</h3><div class="dica">OBJ, STL ou GLB (até 12 000 triângulos). Vale o que você fez no SCAN3D ou no Blender.</div>
    <input type="file" id="oArq" accept=".obj,.stl,.glb" style="width:100%"><div class="dica" id="oMsg"></div>
    <h3>Meus objetos (${meus.length})</h3>${meus.map(m => `<div class="forma"><span class="bol" style="background:${esc(m.cor || '#ccc')}"></span><div><b>${esc(m.nome)}</b> <small class="dica">${esc(m.tipo)}</small><br><small class="dica">ele espera: ${esc(prev(comoObjeto(m)))} · usou ${(cerebro.n[m.id] || 0)}×</small></div><button class="btn s" data-rm="${esc(m.id)}" style="margin-left:auto">tirar</button></div>`).join('') || '<div class="dica">Nenhum ainda.</div>'}
    <h3>O que ele aprendeu</h3><div class="texto"><p>Atenção aos achados: ${atencao.vistos ? `viu ${atencao.vistos}, foi buscar ${atencao.pegou} (${Math.round(100 * atencao.chanceMedia())}%), ignorou ${atencao.ignorou}` : 'ainda não viu nenhum'}.</p><p>Usos de objetos: ${cerebro.usos} · erro do palpite (últimos 20): ${err == null ? '—' : err}${err0 != null && err != null ? ` (no começo era ${err0})` : ''}</p></div>
    <table><thead><tr><th>Objeto</th><th>O que ele espera</th><th>Usos</th></tr></thead><tbody>${CATALOGO.filter(o => !['abajur', 'lixeira'].includes(o.id)).map(o => `<tr><td>${esc(o.nome)}</td><td>${esc(prev(o))}</td><td>${cerebro.n[o.id] || 0}</td></tr>`).join('')}</tbody></table>
    <div class="dica">Cada uso muda os pesos dele; objetos parecidos passam a ter palpites parecidos. O que ele mais faz decide como ele evolui (música, leitura, jardim, arte…).</div>`;
  const cor = () => $('#oCor').value, tam = () => +$('#oTam').value / 100;
  $('#oCriar').onclick = () => { try { const f = $('#oForma'); adicionarMeuObjeto(specPrimitiva({ forma: f.value, tamanho: tam(), cor: cor(), nome: $('#oNome').value || f.options[f.selectedIndex].text })); renderPainel(); } catch (e) { $('#oMsg').textContent = 'Não deu: ' + e.message; } };
  const tela=$('#oTela'),c=tela.getContext('2d'),prevCanvas=$('#oPrev'),pc=prevCanvas.getContext('2d');let camadas=[],historico=[[]],hi=0,ferr='livre',ativo=null,selecionada=-1;
  const copia=v=>JSON.parse(JSON.stringify(v)),salva=()=>{historico=historico.slice(0,hi+1);historico.push(copia(camadas));hi=historico.length-1;},ponto=ev=>{const r=tela.getBoundingClientRect();return[(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height];};
  const dentro=(p,l)=>{const xs=l.pontos.map(q=>q[0]),ys=l.pontos.map(q=>q[1]);return p[0]>=Math.min(...xs)&&p[0]<=Math.max(...xs)&&p[1]>=Math.min(...ys)&&p[1]<=Math.max(...ys);};
  function pontosForma(tipo,a,b){const x1=Math.min(a[0],b[0]),x2=Math.max(a[0],b[0]),y1=Math.min(a[1],b[1]),y2=Math.max(a[1],b[1]);if(tipo==='retangulo')return[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];if(tipo==='elipse')return Array.from({length:40},(_,i)=>{const t=i/40*Math.PI*2;return[(x1+x2)/2+Math.cos(t)*(x2-x1)/2,(y1+y2)/2+Math.sin(t)*(y2-y1)/2]});const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=.012;return[[a[0]-dy/d*w,a[1]+dx/d*w],[b[0]-dy/d*w,b[1]+dx/d*w],[b[0]+dy/d*w,b[1]-dx/d*w],[a[0]+dy/d*w,a[1]-dx/d*w]];}
  function redesenha(){c.clearRect(0,0,520,340);c.lineJoin='round';camadas.forEach((l,i)=>{c.beginPath();l.pontos.forEach((p,j)=>j?c.lineTo(p[0]*520,p[1]*340):c.moveTo(p[0]*520,p[1]*340));c.closePath();c.fillStyle=(l.cor||cor())+'55';c.strokeStyle=i===selecionada?'#25a9ff':(l.cor||cor());c.lineWidth=i===selecionada?5:3;c.fill();c.stroke();});pc.clearRect(0,0,220,150);camadas.forEach((l,i)=>{for(let z=10;z>=0;z--){pc.beginPath();l.pontos.forEach((p,j)=>{const x=25+p[0]*165+z*.7,y=12+p[1]*115-z*.45;j?pc.lineTo(x,y):pc.moveTo(x,y)});pc.closePath();pc.fillStyle=z? '#49344f':(l.cor||cor());pc.fill();}});$('#oCamadas').textContent=camadas.length?`${camadas.length} camada(s) independentes${selecionada>=0?' · selecionada '+(selecionada+1):''}`:'Nenhuma camada';}
  $('#oFerr').querySelectorAll('[data-ferr]').forEach(b=>b.onclick=()=>{ferr=b.dataset.ferr;$('#oFerr').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));});
  tela.onpointerdown=ev=>{const p=ponto(ev);selecionada=-1;for(let i=camadas.length-1;i>=0;i--)if(dentro(p,camadas[i])){selecionada=i;break;}if(ferr==='apagar'&&selecionada>=0){camadas.splice(selecionada,1);selecionada=-1;salva();redesenha();return;}if(ferr==='selecionar'){ativo={inicio:p,original:selecionada>=0?copia(camadas[selecionada].pontos):null};redesenha();return;}ativo={inicio:p,pontos:[p]};tela.setPointerCapture(ev.pointerId);};
  tela.onpointermove=ev=>{if(!ativo)return;const p=ponto(ev);if(ferr==='selecionar'&&selecionada>=0&&ativo.original){const dx=p[0]-ativo.inicio[0],dy=p[1]-ativo.inicio[1];camadas[selecionada].pontos=ativo.original.map(q=>[q[0]+dx,q[1]+dy]);redesenha();return;}if(ferr==='livre')ativo.pontos.push(p);else ativo.pontos=pontosForma(ferr,ativo.inicio,p);const temp={pontos:ativo.pontos,cor:cor()};camadas.push(temp);redesenha();camadas.pop();};
  tela.onpointerup=()=>{if(!ativo)return;if(ferr==='selecionar'){if(selecionada>=0)salva();ativo=null;return;}if(ativo.pontos.length>=3){camadas.push({pontos:ativo.pontos,cor:cor(),espessura:+$('#oProf').value/100});selecionada=camadas.length-1;salva();}ativo=null;redesenha();};
  $('#oUndo').onclick=()=>{if(hi>0){camadas=copia(historico[--hi]);selecionada=-1;redesenha();}};$('#oRedo').onclick=()=>{if(hi<historico.length-1){camadas=copia(historico[++hi]);selecionada=-1;redesenha();}};$('#oLimpa').onclick=()=>{camadas=[];selecionada=-1;salva();redesenha();};$('#oProf').oninput=e=>{$('#oProfV').textContent=e.target.value+'%';if(selecionada>=0){camadas[selecionada].espessura=+e.target.value/100;redesenha();}};
  $('#oDesenho').onclick=()=>{try{adicionarMeuObjeto(specDesenho({caminhos:camadas,tamanho:tam(),cor:cor(),nome:$('#oNome').value||'Objeto desenhado',espessura:+$('#oProf').value/100}));renderPainel();}catch(e){$('#oMsg').textContent='Não deu: '+e.message;}};redesenha();
  $('#oArq').onchange = async ev => { const f = ev.target.files[0]; if (!f) return; try { $('#oMsg').textContent = 'lendo…'; adicionarMeuObjeto(await specDeArquivo(f, { tamanho: tam(), cor: cor() })); renderPainel(); } catch (e) { $('#oMsg').textContent = 'Não consegui ler: ' + e.message; } };
  p.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { removerMeuObjeto(b.dataset.rm); renderPainel(); });
}


// ------------------------------------------------------------ tour guiado (regra do doug: balões que apontam cada controle, na ordem)
function projetar(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera), r = renderer.domElement.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }
const naTela = (id, y = 40, tam = 90) => () => { const o = quarto.objs.get(id); if (!o) return null; const [sx, sy] = projetar(o.x, y, o.z); return { left: sx - tam / 2, top: sy - tam / 2, width: tam, height: tam }; };
const comAba = (aba) => () => irPara(aba);
let tourAtivo = null;
function fazerTour() {
  if (tourAtivo) tourAtivo.fim();
  tourAtivo = iniciarTour([
    { alvo: '#necessidades', texto: '<b>Olhe as barras e baterias</b>Elas mostram energia, alegria, higiene, sono e saúde. Quando uma fica baixa, ele chama você.' },
    { alvo: '#ferramentas', texto: '<b>2. Suas ferramentas</b>Estes três botões mudam o que o mouse (ou o dedo) faz dentro do quarto.' },
    { alvo: '#ferramentas [data-modo="tocar"]', texto: '<b>👆 Tocar</b>Passe o mouse em qualquer objeto para ver o nome e para que serve. Clique para o Xodó ir lá e usar.' },
    { alvo: '#ferramentas [data-modo="mao"]', texto: '<b>✋ Mãozinha</b>Segure o Xodó, a bola, o almofadão ou um objeto seu e solte onde quiser. Solte o Xodó na caminha para ele dormir, na banheira para o banho.' },
    { alvo: '#ferramentas [data-modo="vassoura"]', texto: '<b>🧹 Vassoura</b>Limpa a sujeirinha que ele faz. Também dá para arrastar a sujeira até a lixeira com a mãozinha.' },
    { alvo: naTela('abajur', 70, 110), texto: '<b>3. O abajur</b>Clique para apagar ou acender a luz do quarto. Repare na janela: de noite aparecem a lua e as estrelas.' },
    { alvo: naTela('cama', 30, 150), texto: '<b>4. A caminha</b>Aqui ele dorme. Clique, ou solte o Xodó nela com a mãozinha.' },
    { alvo: naTela('carregador', 20, 90), texto: '<b>5. A estação de bateria</b>A comida básica dele. Há mais comidas no Cardápio da aba Cuidar.' },
    { alvo: '#fita [data-aba="cuidar"]', antes: comAba('cuidar'), texto: '<b>6. Aba Cuidar</b>Refeição, óleo, limpar, luz, remédio, carinho… e o <u>Cardápio</u>: cada comida muda o Xodó de um jeito e conta para a evolução.' },
    { alvo: '#fita [data-aba="brincar"]', antes: comAba('brincar'), texto: '<b>7. Brincar e treinar</b>Lado certo, treino de força, batalha e dança. Vitórias e treinos contam para a evolução.' },
    { alvo: '#fita [data-aba="conversar"]', antes: comAba('conversar'), texto: '<b>8. Conversar</b>Cada palavra nova que você usa entra no vocabulário dele. Do estágio Jovem em diante ele conversa de verdade.' },
    { alvo: '#fita [data-aba="objetos"]', antes: comAba('objetos'), texto: '<b>9. Objetos</b>Crie uma forma, <u>desenhe</u> (o contorno vira 3D) ou <u>importe</u> um arquivo 3D (OBJ, STL, GLB). Ele não sabe o que o objeto faz: prevê, testa e corrige o palpite.' },
    { alvo: '#painel', texto: '<b>O que ele aprendeu</b>No fim desta aba você vê o erro do palpite caindo e o que ele espera de cada objeto. É o aprendizado dele, sem modelo de fora.' },
    { alvo: '#fita [data-aba="mundo"]', antes: comAba('mundo'), texto: '<b>Mundo, pesca e masmorra</b>O mapa muda todo dia. Toque num lugar vizinho para ele explorar (gasta bateria, traz comida, às vezes roupa e uma luta). Aqui também ficam a pesca (pare a barrinha na faixa verde) e a masmorra.' },
    { alvo: '#fita [data-aba="roupas"]', antes: comAba('roupas'), texto: '<b>Guarda-roupa</b>As peças não vêm de loja: são achadas nos passeios, na pesca e na masmorra. Vista as que quiser e elas aparecem no corpo dele.' },
    { alvo: '#fita [data-aba="evolucao"]', antes: comAba('evolucao'), texto: '<b>10. Evolução</b>Mais de 60 formas. O que decide: erros de cuidado, treino, carinho, conversa e, agora, o que ele mais faz no quarto (música, leitura, jardim, arte, esporte…).' },
    { alvo: '#fita [data-aba="diario"]', antes: comAba('diario'), texto: '<b>11. Diário</b>Tudo que aconteceu com ele, com dia e hora.' },
    { alvo: '#bGostei', antes: comAba('cuidar'), texto: '<b>12. 👍 Gostei / 👎 Não gostei</b>Diga se gostou da última coisa que ele fez. Isso ensina o que você prefere e vai para o grafo dele.' },
    { alvo: '#fita [data-aba="ajustes"]', antes: comAba('ajustes'), texto: '<b>13. Ajustes</b>Nome, tempo acelerado (só para teste), renascer (opcional) e a ficha para o corpo de robô da ROBOFICINA.' },
    { alvo: '#bLetra', antes: comAba('cuidar'), texto: '<b>14. A+</b>Aumenta a letra (3 tamanhos). O botão ❓ Tour refaz este passeio quando você quiser. Divirta-se!' },
  ], { inicioNumero:2,totalNumero:21,aoFim: () => { tourAtivo = null; try { localStorage.setItem('xodo_tour_visto', '1'); } catch (e) {} } });
}

function mostrarAbertura(primeira,depois){const a=$('#abertura');$('#aberturaTitulo').textContent=primeira?'Seja bem-vindo ao quartinho do XODÓ':'Bem-vindo de novo';$('#aberturaTexto').textContent=primeira?'Este é o seu tamagotchi. Cuide dele enquanto cresce, aprende e se desenvolve — e vivam muitas experiências novas juntos.':'Seu XODÓ estava esperando por você.';$('#bEntrar').style.display=primeira?'inline-flex':'none';a.classList.remove('oculto');const fechar=()=>{a.classList.add('oculto');depois?.();};$('#bEntrar').onclick=()=>{try{localStorage.setItem('xodo_abertura_vista','1');}catch(e){}fechar();};if(!primeira)setTimeout(fechar,1450);}

// ------------------------------------------------------------ mouse/dedo: interacao.js (nome ao passar, clique usa, mãozinha, vassoura)

// ------------------------------------------------------------ botões fixos
let vozLigada = true, dancando = 0;
$('#bVoz').onclick = () => { vozLigada = !vozLigada; estadoSom.ligado = vozLigada; voz.ligada = vozLigada; voz.sons = vozLigada; if (!vozLigada) voz.calar(); $('#bVoz').textContent = vozLigada ? '🔊 Voz' : '🔇 Mudo'; };
const nota = n => { if (!ultimoEp) return; aprendiz.nota(ultimoEp, n, n ? 'gostei' : 'não gostei'); emocao.evento(n ? 'elogio' : 'xingamento', 0.5); expr(n ? 'orgulhoso' : 'envergonhado', 1.5); ultimoEp = null; };
$('#bGostei').onclick = () => nota(1); $('#bNao').onclick = () => nota(0);
$('#bBolsa').onclick=()=>{$('#bolsaGaveta').classList.toggle('oculto');renderBolsa();};$('#bFechaBolsa').onclick=()=>$('#bolsaGaveta').classList.add('oculto');

// ------------------------------------------------------------ laço
let ultimo = performance.now(), acumulado = 0, quadros = 0, tq = performance.now(), salvarEm = performance.now() + 20000;
let usouCamera = false; controles.addEventListener('start', () => { usouCamera = true; });
// enquadra o quarto inteiro conforme o formato da janela (celular em pé, janela larga…), até o doug mexer na câmera
function enquadrar() { const asp = camera.aspect, tg = controles.target, dir = new THREE.Vector3(0, 0.42, 0.91).normalize(), n=nivelDesenvolvimento(); let d;if(n===0){d=asp<.75?430:350;tg.set(0,26,0);}else if(n<2){d=asp<.75?500:420;tg.set(0,42,-5);}else if(n<4){d=asp<.75?620:530;tg.set(0,58,-15);}else{d=Math.max(760,Math.min(2300,640/(Math.tan(17*Math.PI/180)*Math.min(asp,1.7))));tg.set(0,70,-30);} camera.position.copy(tg).addScaledVector(dir,d); controles.update(); }
function redim() { const el = $('#cena'); renderer.setSize(el.clientWidth, el.clientHeight, false); camera.aspect = el.clientWidth / Math.max(1, el.clientHeight); camera.updateProjectionMatrix(); if (!usouCamera) enquadrar(); }
new ResizeObserver(redim).observe($('#cena'));
function laco(agora) {
  requestAnimationFrame(laco);
  const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora;
  if (!X || !modelo) return;
  acumulado += dt;
  if (acumulado >= 1) {      // regras andam a cada 1 s
    const minTick = (acumulado / 60) * fatorTempo; const ev = passarTempo(X, minTick); acumulado = 0; tickRegras(minTick, agora);
    for (const e of ev) {
      if (e === 'erro_cuidado') { registrar(X, 'Erro de cuidado (ficou 30 min sem atenção).'); falar('Ninguém cuidou de mim…', 'triste'); }
      if (e === 'manha') { falar(['Ei! Olha pra mim!', 'Me dá atenção!', 'Tô entediado…'][Math.floor(Math.random() * 3)], 'desconfiado'); voz.bipes('curioso'); }
      if (e === 'doente') { registrar(X, 'Ficou doente.'); falar('Atchim! Tô doentinho…', 'doente'); }
      if (e === 'dormiu') registrar(X, 'Dormiu.'); if (e === 'acordou') { registrar(X, 'Acordou.'); falar(conversa.frase('acordar'), 'feliz'); }
      if (e === 'hibernou') { registrar(X, 'Entrou em hibernação por falta de cuidado.'); }
      if (e === 'sujeira') voz.bipes('nojo');
    }
    renderLateral();
    if (X.estagio === 'ovo' && podeEvoluir(X) && !(SAVE_V7&&alimentando)) fazerEvolucao();
  }
  emocao.passo(dt);
  // necessidades puxam o humor
  if (X.n.energia < 25) emocao.ponto[0] = Math.min(emocao.ponto[0], -0.3); if (X.n.sono < 25) emocao.ponto[1] = Math.min(emocao.ponto[1], -0.6);
  const ro = modelo.userData.rosto;
  if (agora > exprAte) {
    const alvoExpr = X.hibernando || X.dormindo ? 'dormindo' : X.doente ? 'doente' : X.n.energia < 15 ? 'faminto' : X.manha ? 'desconfiado' : emocao.rotulo().nome;
    if (alvoExpr !== exprAtual && ro?.definir(alvoExpr)) exprAtual = alvoExpr;
  }
  ro?.passo(dt); if (modelo.userData.tela) modelo.userData.tela.userData.textura.needsUpdate = true;
  // movimento: anda pelo tapete quando acordado
  const J = modelo.userData.J; const px0 = pos.x, pz0 = pos.y; let locomocaoV6 = false;
  if(visita?.mecanismos&&!porta.transitando){
    const s=visita.mecanismos,ativo=!X.dormindo&&!X.hibernando&&!RJ.descansando(X)&&!evoluindo&&!passeando,vel=(40+ESTAGIOS.indexOf(X.estagio)*6)/ESC_STUDIO*RJ.eficienciaDaLocomocao(X,locoDoCorpo());
    const objetivo=visita.querEmbarcar?ME.alvoEmbarque(s):alvo?{x:alvo.x/ESC_STUDIO,z:alvo.y/ESC_STUDIO}:null;
    const r=ME.atualizar(s,dt,ativo?objetivo:null,ativo?vel:0);pos.set(s.actor.x*ESC_STUDIO,s.actor.z*ESC_STUDIO);visita.chaoY=s.actor.y*ESC_STUDIO;locomocaoV6=r.andou;
    for(const o of ME.posicoes(s)){const mesh=visita.grupo.userData.pecasPorId.get(o.id);if(mesh)mesh.position.set(o.x*ESC_STUDIO,(o.y+o.h/2)*ESC_STUDIO,o.z*ESC_STUDIO);}
    if(s.actor.dead){morteFisica('queda no laboratório');return;}
    if(visita.querEmbarcar?ME.embarcou(s):r.chegou){visita.querEmbarcar=false;alvo=null;if(chegada){const f=chegada;chegada=null;f();}}if(r.andou)fase+=dt*9;
  } else if (!visita?.mecanismos && !estacaoM001?.ativa && !X.dormindo && !X.hibernando && X.estagio !== 'ovo' && !evoluindo && !passeando && !RJ.descansando(X) && !(inter && inter.est.segurando && inter.est.segurando.tipo === 'pet')) {
    if (visita?.mundo.id!==FV.LAB && !visita?.vertical && !porta.indo && !porta.transitando && !alvo && !chegada && Math.random() < dt * 0.1) { if (visita) { const t = alvoNoMundo(visita.mundo, visita.caixas, visita.chaoY); if (t) alvo = new THREE.Vector2(t.x, t.z); } else alvo = new THREE.Vector2((Math.random() - 0.5) * 420, -120 + Math.random() * 280); }
    if(alvo&&!visita&&porta.indo&&chegada===porta.chegada&&!segmentoQuarto({x:pos.x,z:pos.y},{x:alvo.x,z:alvo.y},obstaculosQuartoV6(),SALA))porta.falhaIda?.();
    if (alvo) { const d = alvo.clone().sub(pos); if (d.length() < (visita?.vertical||!visita&&porta.indo?0.5:5)) { alvo = null; if (chegada) { const f = chegada; chegada = null; f(); } } else { const v = Math.min(d.length(), dt * (40 + ESTAGIOS.indexOf(X.estagio) * 6) * RJ.eficienciaDaLocomocao(X, locoDoCorpo()) * (X.descanso ? 0.5 : 1)); ang = Math.atan2(d.x, d.y); const antes=pos.clone(),prox=posicaoSolida(pos.x+d.x/d.length()*v,pos.y+d.y/d.length()*v);if(visita?.mundo.id===FV.LAB||visita?.vertical){const s={x:pos.x,z:pos.y,y:visita.chaoY},d={x:prox.x,z:prox.y};const r=visita.vertical?VV.mover(visita.vertical,s,d):FV.passoSolo(visita.mundo.pecas,s,d,FV.perfil(locoDoCorpo()));pos.set(r.estado.x,r.estado.z);visita.chaoY=r.estado.y;if(!r.ok){alvo=null;chegada=null;if(porta.indo&&visita.falhaRetorno)visita.falhaRetorno();else {porta.indo=false;falar('Percurso bloqueado: '+r.motivo,'curioso');}if(abaAtual==='mundo')renderPainel();}}else pos.copy(prox);locomocaoV6 = pos.distanceTo(antes) > .001;if(pos.distanceTo(antes)<.05&&!chegada)alvo=null;fase += dt * 9; } }
  }
  if (visita && !porta.transitando && !visita.vertical && ![FV.LAB,ME.LAB].includes(visita.mundo.id) && bloqueia(visita.caixas, pos.x, pos.y, visita.chaoY)) { pos.set(px0, pz0); alvo = null;chegada=null;if(porta.indo&&visita.falhaRetorno)visita.falhaRetorno();else if(visita.mundo.id==='M001')porta.indo=false; }
  if (locomocaoV6 && Math.hypot(pos.x-px0,pos.y-pz0) > .001) { if(visita&&!porta.transitando)FL.deslocamento(visita.fluxo,Math.hypot(pos.x-px0,pos.y-pz0)/ESC_STUDIO);if(visita?.vertical&&!porta.indo)VV.registrarTrilha(visita.vertical,{x:pos.x,z:pos.y,y:visita.chaoY}); const sensor=apoioAtualV6();SV.registrarTrecho(trechosMovimentoV6,sensor?.terreno||terrenoAqui(),dt,Math.hypot(pos.x-px0,pos.y-pz0)/ESC_STUDIO,sensor);
    if(visita&&!porta.transitando){const m=visita.mundo;for(const p of m.coletas||[]){if(WM.recolher(m,p,pos.x,pos.y,visita.chaoY)){FL.resultado(visita.fluxo,'collect',true,true);const mesh=visita.grupo.userData.pecasPorId?.get(p.id);if(mesh)mesh.visible=false;registrar(X,'Coletou '+WM.recompensaMoedas(p)+' moedas; consolidação ao retornar pela porta.');falar('Encontrei moedas!','feliz');}}for(const p of m.livros||[]){if(WM.recolherLivro(m,p,pos.x,pos.y,visita.chaoY)){FL.resultado(visita.fluxo,'livro',true,true);const id=WM.livroDaPeca(p);for(const q of m.livros.filter(q=>WM.livroDaPeca(q)===id)){const mesh=visita.grupo.userData.pecasPorId?.get(q.id);if(mesh)mesh.visible=false;}registrar(X,'Encontrou '+id+'; será guardado ao retornar pela porta.');falar('Encontrei um livro do Studio!','surpreso');}}}
  }
  if(visita&&!porta.transitando&&!visita.mecanismos&&!estacaoM001?.ativa){const r=CR.atualizarEncontros(X,visita.encontros,{x:pos.x,z:pos.y,y:visita.chaoY},dt);for(const e of r.eventos){const tipo={friendly:'amigável',curious:'curiosa',neutral:'neutra',hostile:'hostil'}[e.tipo];const msg='Encontro com '+(e.nome||e.id)+' ('+tipo+').';FL.resultado(visita.fluxo,'criatura',e.tipo!=='hostile',true);registrar(X,msg);aprendiz.episodio('criatura_v6','criatura_'+e.id,msg,'uso_programa');falar(msg,e.tipo==='hostile'?'assustado':'curioso');}if(r.dano>0){feedbackDano(r.dano,X.competencias.integridade);if(r.morte){morteFisica('contato com criatura hostil');return;}}}
  const pulo = visita?.vertical||[FV.LAB,ME.LAB].includes(visita?.mundo.id)?0:dancando > agora ? Math.abs(Math.sin(agora / 160)) * 14 : (alvo ? Math.abs(Math.sin(fase)) * 4 : Math.sin(agora / 600) * 1.5);
  const servicoVisual=X.oficinaV6?.servico; modelo.userData.vistaOficina?.aplicar(servicoVisual?.tipo,MV6.emEstacao(contextoManutencao())?servicoVisual?.fase:null);
  modelo.position.set(pos.x, Math.max(0, pulo) + (visita?.vertical||[FV.LAB,ME.LAB].includes(visita?.mundo.id)?0:inter ? inter.est.elevacao : 0) + (visita ? visita.chaoY : 0), pos.y);
  // atrás de parede no mundo do Studio: círculo pulsante (o bichinho não some, mas o doug sabe onde ele está)
  if (visita) { oclusaoAnel(dt, agora); } else if (anelOclusao) anelOclusao.visible = false;
  if (!evoluindo) modelo.rotation.y += ((dancando > agora ? agora / 300 : (alvo ? ang : Math.atan2(camera.position.x - pos.x, camera.position.z - pos.y))) - modelo.rotation.y) * Math.min(1, dt * 3);
  for (const [k, o] of Object.entries(J)) {
    if(o.userData.juntaV6&&LIMITES[o.userData.juntaV6]){const tipo=o.userData.juntaV6,lim=LIMITES[tipo],lado=o.userData.lado||1,axis=tipo==='garra'?'y':'x',alvoJ=alvo?Math.sin(fase+(lado<0?0:Math.PI))*lim:0;o.rotation[axis]=amortecerJunta(o.rotation[axis],alvoJ,dt,lim);continue;}
    if (k.startsWith('perna_')) o.rotation.x = alvo ? Math.sin(fase + (k.endsWith('-1') ? 0 : Math.PI)) * 0.5 : 0;
    if (k.startsWith('braco_')) o.rotation.z = (o.userData.lado || 1) * ((dancando > agora ? 1.6 + Math.sin(agora / 200) * 0.5 : 0.15 + Math.sin(agora / 700) * 0.1));
    if (k.startsWith('orelha_')) o.rotation.z = (o.userData.lado || 1) * Math.sin(agora / 400) * 0.15;
    if (k === 'antena') o.rotation.z = Math.sin(agora / 300) * 0.2;
    if (k.startsWith('garra_')) o.rotation.x = Math.sin(agora / 450) * 0.3; // corpos da fábrica: garra abre e fecha
    if (k === 'aura') o.rotation.z = agora / 900;
  }
  for (const r of modelo.userData.rodas) r.rotation.x = fase;
  for (const e of modelo.userData.esteiras) e.userData.posicionar(fase * 6);
  if (X.estagio === 'ovo') modelo.rotation.z = Math.sin(agora / 180) * (X.minutosEstagio > 1 ? 0.08 : 0.03);
  else modelo.rotation.z = (inter && inter.est.segurando && inter.est.segurando.tipo === 'pet') ? Math.sin(agora / 80) * 0.18 : 0;
  // luz do quarto (abajur): de noite a janela, o fundo e a luz mudam de verdade
  quarto.luz(X.luzApagada, dt, { hemi, sol, renderer });
  quarto.sincronizarSujeira(X.cocos, () => ({ x: pos.x + (Math.random() - 0.5) * 60, z: Math.min(SALA.zmax, pos.y + 20 + Math.random() * 30) })); quarto.animar(agora);
  if(!estacaoM001?.ativa){if (inter&&!visita?.vertical&&![FV.LAB,ME.LAB].includes(visita?.mundo.id)) inter.passo(dt); autonomo(dt); autoMuseu(agora); if(!visita)atencaoAchados(agora, dt);} X.ambienteV6 ||= normalizarAmbiente(null); quarto.aplicarProgressao(nivelDesenvolvimento(),X.ambienteV6,visita?null:pos,agora);
  // Comida nunca aparece espalhada na sala: só entra no inventário por desafios dos mundos.
  for (let k = pulsos.length - 1; k >= 0; k--) { const q = pulsos[k], t = (agora - q.t0) / 420; if (t >= 1) { q.g.scale.setScalar(q.s0); pulsos.splice(k, 1); } else q.g.scale.setScalar(q.s0 * (1 + 0.12 * Math.sin(Math.PI * t))); }
  if(!estacaoM001?.passo(agora,dt) && visita) { const d = new THREE.Vector3(pos.x, visita.chaoY + 40, pos.y).sub(controles.target).multiplyScalar(Math.min(1, dt * 2)); controles.target.add(d); camera.position.add(d); }
  controles.update(); renderer.render(cena, camera);
  quadros++; if (agora - tq > 1000) { $('#stFps').textContent = `${quadros} qps`; quadros = 0; tq = agora; $('#hudEmocao').textContent = NOMES_PT[exprAtual] || exprAtual; }
  if (agora > salvarEm) { salvarEm = agora + 20000; salvarEstado(); }
}
window.addEventListener('beforeunload', salvarEstado);
if(SAVE_V7){document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')salvarEstado();});}

// ------------------------------------------------------------ início
(async function iniciar() {
  const gl = renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); const nomePlaca = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL';
  $('#stMotor').textContent = /swiftshader|llvmpipe|basic render/i.test(nomePlaca) ? '3D: processador (modo leve)' : '3D: placa de vídeo — ' + String(nomePlaca).replace(/ANGLE \(|\)$/g, '').slice(0, 50);
  let salvo = null;
  if(SAVE_V7){
    try{
      const {gameStore,installBackupPanel}=await import('./v7/game-save.mjs');
      armazenamentoV7=await gameStore({readLegacy:async()=>{const r=await api('/api/estado/ler',{slot:'xodo'});if(!r||!Object.hasOwn(r,'estado'))throw Error('Resposta de leitura inválida');return r.estado},allowNew:PARAM.get('novoV7')==='1'});
      salvo=armazenamentoV7.read();
      installBackupPanel(armazenamentoV7,()=>consumoV7||evoluindo||porta.transitando?armazenamentoV7.read():(X||armazenamentoV7.read()),{beforeRestore:async()=>{if(consumoV7||evoluindo||porta.transitando)throw Error('Aguarde a ação atual terminar antes de restaurar.');pausarV7=true;return true},afterRestoreError:()=>{pausarV7=false}});
      if(!armazenamentoV7.leader){$('#stSalvo').textContent='Somente leitura: '+armazenamentoV7.reason;$('#cena').append(Object.assign(document.createElement('p'),{textContent:'Outra aba controla o Xodó. Feche-a e recarregue para jogar; Backup V7 permite exportar o save.'}));return;}
    }catch(e){$('#stSalvo').textContent='Não abriu o save V7: '+e.message;$('#cena').append(Object.assign(document.createElement('p'),{textContent:'Nenhum progresso foi substituído. '+e.message}));return;}
  }else try { salvo = (await api('/api/estado/ler', { slot: 'xodo' })).estado; } catch (e) {}
  if (PARAM.get('forma') && FORMAS[PARAM.get('forma')]) { X = novoXodo('Xodó'); X.forma = PARAM.get('forma'); X.estagio = FORMAS[X.forma].estagio; X.descobertas.push(X.forma); }
  else if (salvo) {
    X = validar(salvo); emocao.importar(salvo.emocao); conversa.importar(salvo.conversa);
    const fora = (Date.now() - (X.ultimoTick || Date.now())) / 60000;
    if (fora > 1) { passarTempo(X, fora, { ausente: true }); registrar(X, `Você ficou fora ${idadeTexto(fora)}. Ele tirou uma soneca e te esperou.`); }
  } else { X = novoXodo('Xodó'); registrar(X, 'Uma cápsula apareceu no tapete…'); }
  const ok = await aprendiz.carregar(); $('#pillGep').textContent = ok ? 'aprendizado: grafo ligado' : 'aprendizado: só na memória'; $('#stGep').textContent = ok ? 'grafo: E:\\NERAEL_GEP\\xodo.gep.sqlite' : 'grafo: fora do ar';
  if (salvo && salvo.cerebro) cerebro.importar(salvo.cerebro);
  if (salvo && salvo.atencao) atencao.importar(salvo.atencao);
  try { anelPontos = (((await api('/api/estado/ler', { slot: 'xodo_pontos' })).estado) || {}).anel || []; if (!Array.isArray(anelPontos)) anelPontos = []; } catch (e) { anelPontos = []; }
  await carregarObjetos(); X.ambienteV6=normalizarAmbiente(X.ambienteV6); quarto.restaurarAmbiente(X.ambienteV6);
  if(SAVE_V7&&(X.habitat?.mundoAtual||salvo?.viagemV7)){X.habitat.mundoAtual=null;X.viagemV7=null;X.sessaoMundo={itens:{}};registrar(X,'Reabertura segura no quarto; histórico de viagens preservado.');}
  presenteInicial(); trocarModelo(); redim(); renderPainel(); initM001(); if(SAVE_V7&&!await salvarEstado()){$('#stSalvo').textContent='Gravação inicial falhou. Exporte um backup antes de jogar.';return;} requestAnimationFrame(laco);
  inter = criarInteracao({ renderer, camera, controles, quarto, restricoes:()=>({servico:MV6.emServico(X),transicao:!!porta.transitando}), pet: () => modelo, pos, dica: $('#dica3d'), aoUsar: id => usarObjeto(id, 'doug'), aoSujeira, aoPetToque: () => cuidar('carinho'), aoPetDuplo:abrirZoom, aoApontar, aoSoltarPet, aoSoltarObjeto, aoNomear: () => nomeDoPet(), aoConsertar, aoImpactoPet, aoImpactoObjeto });
  window.__dicaT = setTimeout(() => { $('#dicaFerr').style.opacity = 0; }, 9000);
  $('#bTour').onclick = fazerTour; { let tourVisto=false,aberturaVista=false;try{tourVisto=!!localStorage.getItem('xodo_tour_visto');aberturaVista=!!localStorage.getItem('xodo_abertura_vista');}catch(e){}if(!PARAM.get('forma'))setTimeout(()=>mostrarAbertura(!aberturaVista,()=>{if(!tourVisto&&X.estagio!=='ovo')setTimeout(fazerTour,350);}),500); }
  document.querySelectorAll('#ferramentas [data-modo]').forEach(b => b.onclick = () => { inter.modo(b.dataset.modo);$('#moveGizmo').classList.toggle('oculto',b.dataset.modo!=='mao');clearTimeout(window.__dicaT); window.__dicaT = setTimeout(() => { $('#dicaFerr').style.opacity = 0; }, 7000); $('#dicaFerr').style.opacity = 1; document.querySelectorAll('#ferramentas [data-modo]').forEach(c => c.classList.toggle('on', c === b)); $('#dicaFerr').textContent = MODOS[b.dataset.modo].dica; });
  document.querySelectorAll('#moveGizmo [data-move]').forEach(b=>b.onclick=()=>inter.nudge(b.dataset.move));
  if (PARAM.get('expr')) expr(PARAM.get('expr'), 3600);
  setTimeout(() => { window.__pronto = true; }, 1500);
  window.__xodo = { adicionarComidaInventario, morteFisica, tickRegras, tirarPonto, get anel() { return anelPontos; }, get visita() { return visita; }, get X() { return X; }, cuidar, fazerEvolucao, irPara, setFator: f => { fatorTempo = f; }, usarObjeto, quarto, cerebro, get inter() { return inter; }, adicionarMeuObjeto, aoSujeira, pos, fazerTour, camera, controles, visitarMundoStudio, sairMundoStudio, abrirStudioPorId, painelStudio, get visita() { return visita; }, tocar, animarLuta, finalizarPesca, entrarMasmorra, painelMundo, painelRoupas, presenteInicial, atencao, surgirAchado, pegarAchado, passear, achadosVivos: () => achados, COMIDAS,
    proj: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera), r = renderer.domElement.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };      // proj: só para testes na tela
  if (X.estagio === 'ovo') falar('…a cápsula está quentinha. Faça carinho nela!', 'sono'); else falar(conversa.frase('oi'), 'feliz');
})();

// letra maior (conforto visual, 17/11): 3 tamanhos, lembra no navegador
{ let i = 0; try { i = +localStorage.getItem('xodo_letra') || 0; } catch (e) {}
  const b = document.getElementById('bLetra');
  const aplicar = () => { document.body.classList.remove('letra-1', 'letra-2'); if (i % 3) document.body.classList.add('letra-' + (i % 3)); setTimeout(() => window.dispatchEvent(new Event('resize')), 30); if (b) b.textContent = i % 3 === 2 ? 'A−' : 'A+'; };
  aplicar(); if (b) b.onclick = () => { i = (i + 1) % 3; try { localStorage.setItem('xodo_letra', i); } catch (e) {} aplicar(); }; }
