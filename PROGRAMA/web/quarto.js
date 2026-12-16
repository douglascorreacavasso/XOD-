// quarto.js — o quartinho 3D do XODÓ com objetos de verdade (01/12/2026). Cada objeto tem nome, descrição e posição; a interação
// (passar o mouse, clicar, pegar com a mão) fica em interacao.js. Aqui só se monta a cena e se mexe na luz, na janela e na sujeira.
import * as THREE from 'three';
import { mat, caixa, cilindro, esfera, torno } from '/nucleo/pecas.js';
import { CATALOGO, POR_ID } from './objetos.js';
import { atualizarCamada, ativarMovel, transitorio, visibilidadeMovel, limparTransitorios, posicaoSalvaValida, planejarInstalacao } from './ambiente_v6.js';

export const SALA = { xmin: -330, xmax: 330, zmin: -230, zmax: 210 };     // onde ele pode andar
// position e rotation do three.js são só de leitura: copia em vez de atribuir
const COLOCA = (m, o) => { if (o.position) m.position.copy(o.position); if (o.rotation) m.rotation.copy(o.rotation); return m; };
const M = (c, o = {}) => mat(c, { rugosidade: 0.7, ...o });

export function criarQuarto(cena) {
  const objs = new Map();     // id -> { id, grupo, x, z, raio, movel, nome, desc }
  const raiz = new THREE.Group(); cena.add(raiz);
  const REQ = { portal:1, carregador:8, abajur:4, cama:1, almofada:4, bola:8, caixa:4, banheira:4, espelho:4, lixeira:4, estante:8, telinha:8, planta:8, cavalete:8, teclado:13, esteira:13, janela:4 };
  function texturaRecortada(url,centro=false){const tex=new THREE.CanvasTexture(document.createElement('canvas'));const im=new Image();im.onload=()=>{const w=512,h=Math.round(512*im.height/im.width),cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,w,h);const d=c.getImageData(0,0,w,h),q=new Int32Array(w*h),v=new Uint8Array(w*h);let a=0,b=0;const add=i=>{if(i>=0&&i<w*h&&!v[i]){v[i]=1;q[b++]=i;}};for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}if(centro)add((h*.52|0)*w+(w*.5|0));while(a<b){const i=q[a++],p=i*4,r=d.data[p],g=d.data[p+1],bl=d.data[p+2];d.data[p+3]=0;const ns=[i-1,i+1,i-w,i+w];for(const n of ns){if(n<0||n>=w*h||v[n])continue;const np=n*4,dr=d.data[np]-r,dg=d.data[np+1]-g,db=d.data[np+2]-bl;if(dr*dr+dg*dg+db*db<900)add(n);}}c.putImageData(d,0,0);tex.image=cv;tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true;};im.src=url;return tex;}
  const regs = (id, grupo, x, z, raio, extra = {}) => {
    const d = POR_ID[id] || {}; grupo.position.set(x, grupo.position.y || 0, z);
    grupo.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    grupo.userData.objId = id; raiz.add(grupo);
    // Todo móvel/objeto solto pode ser agarrado. Só elementos estruturais marcados
    // explicitamente com movel:false (janela, parede) ficam fixos.
    grupo.userData.reqNivel = Number.isFinite(extra.reqNivel) ? extra.reqNivel : (REQ[id] ?? 3);
    const box=new THREE.Box3().setFromObject(grupo), tam=new THREE.Vector3();box.getSize(tam);const baseLocal=box.min.y-grupo.position.y;
    const r = { id, grupo, x, z, raio, nome: d.nome || extra.nome || id, desc: d.desc || extra.desc || '', movel: extra.movel !== false, y0: grupo.position.y, baseLocal, altura:Math.max(8,tam.y), reqNivel: grupo.userData.reqNivel, durabilidade: 100, quebrado: false, original:{x,y:grupo.position.y,z} }; objs.set(id, r); return r;
  };

  // No nível zero existe somente esta pequena plataforma e o ovo.
  const baseOvo = new THREE.Mesh(new THREE.CylinderGeometry(58,58,8,48),M(0x7d7890,{rugosidade:.85})); baseOvo.position.y=4; baseOvo.receiveShadow=true; raiz.add(baseOvo); baseOvo.userData.somenteOvo=true;

  // ---- casca do quarto: piso de madeira clara, parede de fundo e parede da esquerda
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(900, 640), M(0xf7f7fa, { rugosidade: 0.92 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, -10); piso.receiveShadow = true; piso.userData.reqNivel=1; raiz.add(piso);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(900, 330), M(0xe8d5e0)); fundo.position.set(0, 165, -330); fundo.receiveShadow = true; raiz.add(fundo);
  const lado = new THREE.Mesh(new THREE.PlaneGeometry(640, 330), M(0xdfc8d8)); lado.rotation.y = Math.PI / 2; lado.position.set(-450, 165, -10); lado.receiveShadow = true; raiz.add(lado);
  const rodape = caixa(900, 14, 4, M(0xffffff), 0); rodape.position.set(0, 7, -327); raiz.add(rodape);
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(190, 64), M(0xffb3d1, { rugosidade: 1 })); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, 0.6, 0); tapete.receiveShadow = true; raiz.add(tapete);
  const borda = new THREE.Mesh(new THREE.RingGeometry(168, 190, 64), M(0xff8fbf, { rugosidade: 1 })); borda.rotation.x = -Math.PI / 2; borda.position.set(0, 0.8, 0); raiz.add(borda);
  for(const e of [fundo,lado,rodape]) e.userData.reqNivel=1;for(const e of [tapete,borda])e.userData.reqNivel=8;

  // ---- janela com céu (de dia: azul claro e sol; de noite: azul escuro, lua e estrelas)
  const janela = new THREE.Group();
  const moldura = caixa(150, 120, 6, M(0xffffff), 3); janela.add(moldura);
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(132, 102), new THREE.MeshBasicMaterial({ color: 0x9fd4ff, toneMapped: false })); ceu.position.z = 3.5; janela.add(ceu);
  const discoSol = new THREE.Mesh(new THREE.CircleGeometry(15, 32), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, toneMapped: false })); discoSol.position.set(28, 24, 4); janela.add(discoSol);
  const lua = new THREE.Mesh(new THREE.CircleGeometry(12, 32), new THREE.MeshBasicMaterial({ color: 0xf4f0ff, toneMapped: false, transparent: true, opacity: 0 })); lua.position.set(-30, 26, 4); janela.add(lua);
  const estrelas = []; for (let i = 0; i < 16; i++) { const e = new THREE.Mesh(new THREE.CircleGeometry(1.5, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0 })); e.position.set((Math.random() - 0.5) * 120, (Math.random() - 0.5) * 90, 4); janela.add(e); estrelas.push(e); }
  const cruz1 = caixa(3, 102, 2, M(0xffffff), 0), cruz2 = caixa(132, 3, 2, M(0xffffff), 0); cruz1.position.z = cruz2.position.z = 5; janela.add(cruz1, cruz2);
  janela.position.set(-110, 190, -327); raiz.add(janela); janela.userData.objId = 'janela';
  objs.set('janela', { id: 'janela', grupo: janela, x: -110, z: -327, raio: 70, nome: 'Janela', desc: 'Mostra se é dia ou noite lá fora. Apague a luz no abajur e o céu escurece.', movel: false, y0: 190, reqNivel:2, durabilidade:100, quebrado:false });
  janela.userData.reqNivel=2;

  // Porta em duas camadas: moldura vazada e folha articulada na dobradiça.
  let portalFolha=null, vortice=null, alavanca=null;
  { const carrega=u=>{const t=new THREE.TextureLoader().load(u);t.colorSpace=THREE.SRGBColorSpace;return t;},g=new THREE.Group(),matM=new THREE.MeshBasicMaterial({map:carrega('./assets/porta_moldura_v2.png'),transparent:true,alphaTest:.08,side:THREE.DoubleSide,toneMapped:false});
    const moldura=new THREE.Mesh(new THREE.PlaneGeometry(130,220),matM);moldura.position.set(0,110,1);g.add(moldura);
    portalFolha=new THREE.Group();portalFolha.position.set(-48,0,3);const folha=new THREE.Mesh(new THREE.PlaneGeometry(98,190),new THREE.MeshBasicMaterial({map:carrega('./assets/porta_folha_v2.png'),transparent:true,alphaTest:.08,side:THREE.DoubleSide,toneMapped:false}));folha.position.set(49,96,0);portalFolha.add(folha);g.add(portalFolha);
    // 07/12: vórtice atrás da folha (aparece depois de escolher o destino) e alavanca ao lado da moldura
    { const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d'),gr=c.createRadialGradient(128,128,6,128,128,128);gr.addColorStop(0,'#fff6fb');gr.addColorStop(.35,'#d9b8f0');gr.addColorStop(.75,'#8fb8e8');gr.addColorStop(1,'rgba(90,70,140,0)');c.fillStyle=gr;c.fillRect(0,0,256,256);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5;for(let b=0;b<4;b++){c.beginPath();for(let i=0;i<90;i++){const a=i*.13+b*Math.PI/2,r=i*1.35;c.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);}c.stroke();}
      const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;vortice=new THREE.Mesh(new THREE.CircleGeometry(46,48),new THREE.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,depthWrite:false}));vortice.scale.set(1,1.85,1);vortice.position.set(0,96,1.5);vortice.visible=false;g.add(vortice); }
    { alavanca=new THREE.Group();alavanca.position.set(86,0,10);const mb=new THREE.MeshStandardMaterial({color:0xb99ab0,roughness:.6}),mk=new THREE.MeshStandardMaterial({color:0xf2a7c9,roughness:.35,emissive:0x4a2238,emissiveIntensity:.25});
      const base=new THREE.Mesh(new THREE.BoxGeometry(18,12,12),mb);base.position.y=62;alavanca.add(base);const haste=new THREE.Group();haste.position.y=66;const h=new THREE.Mesh(new THREE.CylinderGeometry(2,2,38,10),mb);h.position.y=19;haste.add(h);const k=new THREE.Mesh(new THREE.SphereGeometry(6,16,12),mk);k.position.y=40;haste.add(k);haste.rotation.z=.55;alavanca.add(haste);alavanca.userData.haste=haste;alavanca.visible=false;g.add(alavanca); }
    regs('portal',g,265,-323,67,{movel:false,nome:'Porta dos mundos',desc:'Porta mágica fixa na parede. Toque para abrir; toque de novo e ele vai até ela e puxa a alavanca do sorteio.',reqNivel:1}); }

  // ---- caminha (com travesseiro e cobertor)
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(170, 22, 110, M(0xb9a3ff), 6), { position: new THREE.Vector3(0, 11, 0) }));
    g.add(COLOCA(caixa(170, 8, 110, M(0xe8e0ff), 4), { position: new THREE.Vector3(0, 26, 0) }));
    g.add(COLOCA(caixa(56, 14, 38, M(0xffffff), 6), { position: new THREE.Vector3(-52, 36, 0) }));
    g.add(COLOCA(caixa(8, 56, 112, M(0x8a6ae0), 3), { position: new THREE.Vector3(-88, 28, 0) }));
    const cama=regs('cama', g, -290, -250, 100); cama.camadas=[{n:2,mesh:g.children[2]},{n:2,mesh:g.children[3]}];
    // Costuras e acabamento ficam no interior do volume existente, sem ampliar o colisor.
    for(const dz of [-35,35]){const m=caixa(92,1,2,M(0xa28ce4),0);m.position.set(24,30.6,dz);g.add(m);cama.camadas.push({n:3,mesh:m});}
    for(let i=0;i<5;i++){const m=caixa(2,1,60,M(0xc8baf2),0);m.position.set(-12+i*16,30.7,0);g.add(m);cama.camadas.push({n:4,mesh:m});} }

  // ---- abajur sobre uma mesinha (a lâmpada que liga e desliga a luz do quarto)
  const lampB = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd36b, emissiveIntensity: 1.6, roughness: 0.4 });
  const lampLuz = new THREE.PointLight(0xffe2b0, 0, 600, 2);
  { const g = new THREE.Group();g.add(COLOCA(cilindro(13,13,5,M(0xc6a57d)),{position:new THREE.Vector3(0,2.5,0)}));g.add(COLOCA(cilindro(2,2,28,M(0x8a6a4a)),{position:new THREE.Vector3(0,19,0)}));const copa=new THREE.Mesh(new THREE.CylinderGeometry(8,14,16,24,1,true),new THREE.MeshStandardMaterial({color:0xffc9dd,emissive:0xffa0c8,emissiveIntensity:.35,side:THREE.DoubleSide,roughness:.8}));copa.position.y=38;g.add(copa);const bulbo=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),lampB);bulbo.position.y=36;g.add(bulbo);lampLuz.position.set(0,38,0);g.add(lampLuz);regs('abajur',g,-145,-265,28); }

  // ---- estação fixa de recarga por contato (não é comida)
  { const g = new THREE.Group(), cuia = torno([[0, 0], [34, 0], [40, 18], [38, 20], [30, 6], [0, 6]], M(0x7fd8a6, { rugosidade: 0.4, duplo: true })); g.add(cuia);
    g.add(COLOCA(esfera(10, new THREE.MeshStandardMaterial({ color: 0xffe28a, emissive: 0xffc83a, emissiveIntensity: 0.6, roughness: 0.4 }), 1, 1.6, 1), { position: new THREE.Vector3(0, 24, 0) }));
    regs('carregador', g, 130, -170, 55); }

  // ---- banheira de óleo
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(130, 40, 76, M(0xffffff, { rugosidade: 0.3 }), 18), { position: new THREE.Vector3(0, 20, 0) }));
    g.add(COLOCA(caixa(112, 6, 58, M(0xe0a84a, { rugosidade: 0.2 }), 10), { position: new THREE.Vector3(0, 40, 0) }));
    for (const dx of [-48, 48]) for (const dz of [-26, 26]) g.add(COLOCA(esfera(6, M(0xcccccc)), { position: new THREE.Vector3(dx, 3, dz) }));
    g.add(COLOCA(cilindro(3, 3, 50, M(0xb8b8c8, { metal: 0.6 })), { position: new THREE.Vector3(-50, 62, -30) }));
    regs('banheira', g, -330, -70, 85); }

  // ---- almofadão (movível)
  { const g = new THREE.Group(); g.add(COLOCA(esfera(40, M(0xffd6a0), 1.3, 0.55, 1.1), { position: new THREE.Vector3(0, 20, 0) })); regs('almofada', g, -170, 120, 55, { movel: true }); }

  // ---- caixa de brinquedos
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(90, 50, 62, M(0xf0a8c8), 6), { position: new THREE.Vector3(0, 25, 0) }));
    g.add(COLOCA(esfera(12, M(0x7fb8ff)), { position: new THREE.Vector3(-20, 56, 0) }));
    g.add(COLOCA(caixa(22, 22, 22, M(0xffd36b), 3), { position: new THREE.Vector3(14, 60, 6) }));
    g.add(COLOCA(cilindro(8, 8, 30, M(0x9fe0b0)), { position: new THREE.Vector3(28, 55, -8), rotation: new THREE.Euler(0, 0, 1.1) }));
    regs('caixa', g, 280, 120, 65); }

  // ---- bola saltitante (movível)
  { const g = new THREE.Group(); g.add(COLOCA(esfera(17, M(0xff7aa8, { rugosidade: 0.3 })), { position: new THREE.Vector3(0, 17, 0) }));
    g.add(COLOCA(new THREE.Mesh(new THREE.TorusGeometry(17, 1.6, 8, 32), M(0xffffff)), { position: new THREE.Vector3(0, 17, 0) }));
    regs('bola', g, 80, 120, 34, { movel: true }); }

  // ---- estante de livros
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(110, 150, 30, M(0xd9b08c), 3), { position: new THREE.Vector3(0, 75, 0) }));
    const cores = [0xe58aa8, 0x8ac4e5, 0xe5d48a, 0x9ae58a, 0xb08ae5, 0xe5a88a];
    for (let nivel = 0; nivel < 3; nivel++) for (let i = 0; i < 6; i++) g.add(COLOCA(caixa(12, 30 + (i % 3) * 4, 20, M(cores[(i + nivel) % 6]), 1), { position: new THREE.Vector3(-40 + i * 16, 22 + nivel * 46 + 16, 3) }));
    regs('estante', g, 150, -305, 70); }

  // ---- teclado musical
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(120, 12, 40, M(0x3a3548), 3), { position: new THREE.Vector3(0, 30, 0) }));
    for (let i = 0; i < 8; i++) g.add(COLOCA(caixa(12, 6, 32, M(0xffffff), 1), { position: new THREE.Vector3(-49 + i * 14, 38, 0) }));
    for (const pos of [-35, -21, 7, 21, 35]) g.add(COLOCA(caixa(8, 7, 20, M(0x222222), 1), { position: new THREE.Vector3(pos, 41, -6) }));
    for (const dx of [-50, 50]) g.add(COLOCA(cilindro(3, 3, 30, M(0x6a6a7a)), { position: new THREE.Vector3(dx, 15, 0) }));
    regs('teclado', g, 320, -50, 75); }

  // ---- telinha de jogos
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(70, 46, 8, M(0x2f2a3a), 4), { position: new THREE.Vector3(0, 70, 0) }));
    g.add(COLOCA(caixa(60, 36, 2, new THREE.MeshBasicMaterial({ color: 0x9fd4c8, toneMapped: false }), 2), { position: new THREE.Vector3(0, 70, 5) }));
    g.add(COLOCA(cilindro(4, 8, 30, M(0x4a4458)), { position: new THREE.Vector3(0, 30, 0) }));
    g.add(COLOCA(caixa(34, 5, 24, M(0x4a4458), 2), { position: new THREE.Vector3(0, 2, 0) }));
    regs('telinha', g, 250, -230, 55); }

  // ---- vasinho de planta
  { const g = new THREE.Group();
    g.add(COLOCA(cilindro(18, 13, 28, M(0xd99a6a)), { position: new THREE.Vector3(0, 14, 0) }));
    for (let i = 0; i < 6; i++) { const f = esfera(13, M(0x5fc07a), 0.55, 1.5, 0.3); f.position.set(Math.cos(i) * 9, 42, Math.sin(i) * 9); f.rotation.z = Math.cos(i) * 0.5; f.rotation.x = Math.sin(i) * 0.5; g.add(f); }
    g.add(COLOCA(esfera(7, M(0xff8fb0)), { position: new THREE.Vector3(0, 62, 0) }));
    regs('planta', g, -410, 120, 40); }

  // ---- cavalete de pintura
  { const g = new THREE.Group();
    for (const dx of [-26, 26]) g.add(COLOCA(cilindro(2, 2, 110, M(0x9a7a5a)), { position: new THREE.Vector3(dx, 55, 0), rotation: new THREE.Euler(0, 0, dx * 0.004) }));
    g.add(COLOCA(cilindro(2, 2, 70, M(0x9a7a5a)), { position: new THREE.Vector3(0, 55, -28), rotation: new THREE.Euler(0.35, 0, 0) }));
    g.add(COLOCA(caixa(58, 46, 3, M(0xffffff), 1), { position: new THREE.Vector3(0, 78, 4) }));
    g.add(COLOCA(esfera(10, M(0xff7aa8), 1.4, 0.8, 0.2), { position: new THREE.Vector3(-10, 84, 6) }));
    g.add(COLOCA(esfera(8, M(0x7fb8ff), 1.4, 0.8, 0.2), { position: new THREE.Vector3(10, 70, 6) }));
    regs('cavalete', g, 20, -200, 55); }

  // ---- espelho na parede da esquerda
  { const g = new THREE.Group();
    g.add(COLOCA(new THREE.Mesh(new THREE.CircleGeometry(36, 40), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, metalness: 0.8, roughness: 0.1 })), { position: new THREE.Vector3(2, 0, 0) }));
    g.add(COLOCA(new THREE.Mesh(new THREE.RingGeometry(36, 42, 40), M(0xffd36b, { metal: 0.4 })), { position: new THREE.Vector3(2, 0, 0.5) }));
    g.rotation.y = Math.PI / 2; g.position.y = 140; const r = regs('espelho', g, -447, 60, 55); r.y0 = 140; }

  // ---- esteira de treino
  { const g = new THREE.Group();
    g.add(COLOCA(caixa(110, 12, 50, M(0x4a4458), 4), { position: new THREE.Vector3(0, 8, 0) }));
    g.add(COLOCA(caixa(104, 3, 44, M(0x7a7490), 1), { position: new THREE.Vector3(0, 15, 0) }));
    g.add(COLOCA(cilindro(2, 2, 60, M(0xb8b8c8, { metal: 0.6 })), { position: new THREE.Vector3(-50, 45, 0) }));
    g.add(COLOCA(caixa(24, 18, 40, M(0xffd36b), 3), { position: new THREE.Vector3(-50, 78, 0) }));
    regs('esteira', g, -40, 210, 70); }

  // ---- saco de pancada (academia: boxe)
  { const g = new THREE.Group(), pele = M(0xf09aa8, { rugosidade: 0.5 });
    g.add(COLOCA(cilindro(24, 24, 6, M(0x4a4458)), { position: new THREE.Vector3(0, 3, 0) }));
    g.add(COLOCA(cilindro(2.2, 2.2, 150, M(0xb8b8c8, { metal: 0.6 })), { position: new THREE.Vector3(0, 75, 0) }));
    g.add(COLOCA(cilindro(2.2, 2.2, 52, M(0xb8b8c8, { metal: 0.6 })), { position: new THREE.Vector3(26, 150, 0), rotation: new THREE.Euler(0, 0, Math.PI / 2) }));
    const saco = new THREE.Group(); saco.position.set(52, 148, 0); saco.add(COLOCA(cilindro(15, 15, 62, pele), { position: new THREE.Vector3(0, -38, 0) })); saco.add(COLOCA(cilindro(1, 1, 8, M(0x888890)), { position: new THREE.Vector3(0, -3, 0) })); saco.add(COLOCA(cilindro(15.5, 15.5, 5, M(0xffffff)), { position: new THREE.Vector3(0, -22, 0) }));
    g.add(saco); g.userData.saco = saco; regs('saco', g, 200, 170, 60); }

  // ---- lixeirinha
  { const g = new THREE.Group();
    g.add(COLOCA(cilindro(20, 15, 44, M(0x9ac4d8)), { position: new THREE.Vector3(0, 22, 0) }));
    g.add(COLOCA(new THREE.Mesh(new THREE.TorusGeometry(20, 2.4, 8, 28), M(0x7aa4b8)), { position: new THREE.Vector3(0, 44, 0), rotation: new THREE.Euler(Math.PI / 2, 0, 0) }));
    regs('lixeira', g, 360, 200, 40); }

  // ---- luz do quarto: dia = claro e alegre; noite = escuro azulado (a lâmpada do abajur apaga/acende)
  const diaCor = new THREE.Color(0x3a2f4a), noiteCor = new THREE.Color(0x05050d), cor = new THREE.Color();
  const cieloDia = new THREE.Color(0x9fd4ff), cieloNoite = new THREE.Color(0x0b1033), cc = new THREE.Color();
  let nivelNoite = 0;
  function luz(noite, dt, { hemi, sol, renderer }) {
    nivelNoite += ((noite ? 1 : 0) - nivelNoite) * Math.min(1, dt * 3);
    const k = nivelNoite;
    cena.background = cor.copy(diaCor).lerp(noiteCor, k);
    hemi.intensity = 0.8 * (1 - k) + 0.3 * k; sol.intensity = 2.0 * (1 - k) + 0.25 * k;
    hemi.color.setHex(k > 0.5 ? 0x8aa0ff : 0xfff0f6);
    renderer.toneMappingExposure = 1 - 0.4 * k;
    ceu.material.color.copy(cieloDia).lerp(cieloNoite, k); lua.material.opacity = k; discoSol.material.opacity = 1 - k;
    for (const e of estrelas) e.material.opacity = k * (0.5 + 0.5 * Math.sin(performance.now() / 500 + e.position.x));
    lampB.emissiveIntensity = 1.6 * (1 - k) + 0.25 * k; lampLuz.intensity = 0.4e4 * k + 1e3 * (1 - k);
    return k;
  }

  // ---- sujeira visível: montinhos de graxa com cheirinho (linhas) e mosquinhas
  const sujeiras = [];
  function criarSujeira(x, z) {
    const g = new THREE.Group(), m = M(0x7a5a3a, { rugosidade: 0.6 });
    g.add(COLOCA(esfera(14, m, 1.2, 0.5, 1.2), { position: new THREE.Vector3(0, 5, 0) }));
    g.add(COLOCA(esfera(10, m, 1.1, 0.55, 1.1), { position: new THREE.Vector3(0, 12, 0) }));
    g.add(COLOCA(new THREE.Mesh(new THREE.ConeGeometry(6, 14, 14), m), { position: new THREE.Vector3(0, 22, 0) }));
    g.add(COLOCA(esfera(2.2, M(0xffffff)), { position: new THREE.Vector3(-4, 14, 10) }), COLOCA(esfera(2.2, M(0xffffff)), { position: new THREE.Vector3(4, 14, 10) }));
    g.add(COLOCA(esfera(1, M(0x111111)), { position: new THREE.Vector3(-4, 14, 11.6) }), COLOCA(esfera(1, M(0x111111)), { position: new THREE.Vector3(4, 14, 11.6) }));
    const cheiro = []; for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(5, 0.8, 6, 16, Math.PI * 1.2), new THREE.MeshBasicMaterial({ color: 0xbfd060, transparent: true, opacity: 0.8, toneMapped: false })); c.position.set((i - 1) * 12, 34, 0); g.add(c); cheiro.push(c); }
    const moscas = []; for (let i = 0; i < 2; i++) { const f = esfera(1.6, M(0x222222)); g.add(f); moscas.push(f); }
    g.position.set(x, 0, z); g.userData.sujeira = true; g.userData.cheiro = cheiro; g.userData.moscas = moscas; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    raiz.add(g); return g;
  }
  function sincronizarSujeira(n, onde) {
    while (sujeiras.length < n) { const p = onde ? onde() : { x: (Math.random() - 0.5) * 360, z: (Math.random() - 0.5) * 220 }; sujeiras.push(criarSujeira(p.x, p.z)); }
    while (sujeiras.length > n) raiz.remove(sujeiras.pop());
  }
  function animar(t) {
    for (const g of sujeiras) {
      g.userData.cheiro.forEach((c, i) => { c.position.y = 34 + ((t / 30 + i * 8) % 20); c.material.opacity = 0.8 - ((t / 30 + i * 8) % 20) / 25; c.rotation.z = t / 400 + i; });
      g.userData.moscas.forEach((f, i) => { f.position.set(Math.cos(t / 200 + i * 3) * 18, 30 + Math.sin(t / 150 + i) * 6, Math.sin(t / 200 + i * 3) * 18); });
    }
  }
  // Camadas de acabamento do piso sem alteração de altura de colisão.
  const detalhesPiso=new THREE.Group();raiz.add(detalhesPiso);detalhesPiso.userData.reqNivel=1;
  const pisoDetalhes=[];
  for(let i=-8;i<=8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2,638),M(0xd9cbd0));m.rotation.x=-Math.PI/2;m.position.set(i*50,0.08,-10);detalhesPiso.add(m);pisoDetalhes.push({n:2,mesh:m});}
  for(let i=-7;i<=7;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(48,1.2),M(0xcbb8c3));m.rotation.x=-Math.PI/2;m.position.set(i*50+25,.09,i%2?100:-100);detalhesPiso.add(m);pisoDetalhes.push({n:3,mesh:m});}
  let ultimoPlanejamento=-Infinity;
  const solido=o=>!['janela','espelho'].includes(o.id)&&!o.quebrado;
  const disco=o=>({id:o.id,x:o.x,z:o.z,r:Math.max(12,o.raio*.72),solido:solido(o)});
  function aplicarProgressao(nivel,estado=null,pos=null,agora=0){
    nivel=Math.max(0,Number(nivel)||0);baseOvo.visible=nivel<1;
    const camada=estado?atualizarCamada(estado,nivel):0;
    for(const o of raiz.children){if(o===baseOvo||o.userData?.objId)continue;const req=o.userData?.reqNivel;if(Number.isFinite(req))o.visible=nivel>=req;else if(o.userData?.sujeira)o.visible=nivel>=1;}
    if(estado&&pos&&nivel>=1&&agora-ultimoPlanejamento>=500){
      ultimoPlanejamento=agora;
      limparTransitorios(estado,[...objs.keys()]);
      const existentes=[...objs.values()].filter(o=>estado.ativos.includes(o.id)&&solido(o)).map(disco);
      const portal=objs.get('portal'),saida={x:portal.x,z:SALA.zmin};
      for(const o of objs.values()){
        if(transitorio(o.id)||o.quebrado||nivel<o.reqNivel||estado.ativos.includes(o.id))continue;
        // A porta original é a âncora de saída, não um móvel novo.
        if(o.id==='portal'){estado.ativos.push(o.id);existentes.push(disco(o));continue;}
        const r=planejarInstalacao(estado,disco(o),existentes,{pos:{x:pos.x,z:pos.y},saida,limites:SALA,raio:34},{movel:o.movel});
        o.pendenciaV6=r.ok?null:r.motivo;if(r.ok){if(r.realocado){o.x=r.x;o.z=r.z;o.grupo.position.x=r.x;o.grupo.position.z=r.z;}if(solido(o))existentes.push(disco(o));}
      }
    }
    for(const o of objs.values()){
      o.grupo.visible=visibilidadeMovel(o,nivel,estado);
      for(const d of o.camadas||[])d.mesh.visible=camada>=d.n;
    }
    for(const d of pisoDetalhes)d.mesh.visible=camada>=d.n;
  }
  function capturarAmbiente(estado){
    limparTransitorios(estado,[...objs.keys()]);
    for(const o of objs.values())if(!transitorio(o.id)&&estado.ativos.includes(o.id)){const original=o.original||{x:o.x,y:o.y0,z:o.z},s={x:o.x,y:o.grupo.position.y,z:o.z,vida:o.durabilidade??100,quebrado:!!o.quebrado};if(posicaoSalvaValida(s,original,SALA))estado.objetos[o.id]=s;}
  }
  function restaurarAmbiente(estado){
    ultimoPlanejamento=-Infinity;
    limparTransitorios(estado,[...objs.keys()]);
    for(const o of objs.values()){const s=estado.objetos[o.id];if(!s)continue;const original=o.original||{x:o.x,y:o.y0,z:o.z};if(o.movel&&posicaoSalvaValida(s,original,SALA)){o.x=s.x;o.z=s.z;o.grupo.position.set(s.x,s.y,s.z);}o.durabilidade=s.vida;o.quebrado=s.quebrado||s.vida===0;}
  }
  function reiniciarAmbiente(){
    ultimoPlanejamento=-Infinity;
    for(const [id,o] of objs){if(transitorio(id)){raiz.remove(o.grupo);objs.delete(id);continue;}const p=o.original;if(p){o.x=p.x;o.z=p.z;o.grupo.position.set(p.x,p.y,p.z);}o.durabilidade=100;o.quebrado=false;o.pendenciaV6=null;}
    aplicarProgressao(0);
  }
  function abrirPortal(){return new Promise(resolve=>{if(!portalFolha)return resolve();const ini=performance.now(),de=portalFolha.rotation.y,ate=-Math.PI*.72;const q=t=>{const k=Math.min(1,(t-ini)/720),s=k*k*(3-2*k);portalFolha.rotation.y=de+(ate-de)*s;if(k<1)requestAnimationFrame(q);else resolve();};requestAnimationFrame(q);});}
  function fecharPortal(){mostrarVortice(false);if(alavanca)alavanca.visible=false;return new Promise(resolve=>{if(!portalFolha)return resolve();const ini=performance.now(),de=portalFolha.rotation.y;const q=t=>{const k=Math.min(1,(t-ini)/650),s=k*k*(3-2*k);portalFolha.rotation.y=de*(1-s);if(k<1)requestAnimationFrame(q);else resolve();};requestAnimationFrame(q);});}
  let girando=false;function mostrarVortice(on){if(!vortice)return;vortice.visible=!!on;if(on&&!girando){girando=true;const q=()=>{if(!vortice.visible){girando=false;return;}vortice.rotation.z-=.035;requestAnimationFrame(q);};q();}}
  function mostrarAlavanca(on){if(alavanca)alavanca.visible=!!on;}
  function puxarAlavanca(){return new Promise(resolve=>{if(!alavanca)return resolve();alavanca.visible=true;const h=alavanca.userData.haste,ini=performance.now();const q=t=>{const k=Math.min(1,(t-ini)/900),ida=k<.45?k/.45:1-(k-.45)/.55;h.rotation.z=.55-1.1*Math.sin(Math.min(1,ida)*Math.PI/2);if(k<1)requestAnimationFrame(q);else{h.rotation.z=.55;resolve();}};requestAnimationFrame(q);});}
  aplicarProgressao(0);
  return { raiz, objs, luz, sujeiras, sincronizarSujeira, animar, lampLuz, SALA, adicionar: regs, aplicarProgressao, capturarAmbiente, restaurarAmbiente, reiniciarAmbiente, abrirPortal, fecharPortal, mostrarVortice, mostrarAlavanca, puxarAlavanca };
}
