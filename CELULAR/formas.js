// formas.js — monta em 3D cada forma do XODÓ a partir dos parâmetros de FORMAS (xodo.js).
// Escrito pelo Claude em 16/11/2026 (infraestrutura). Usa as mesmas peças e o mesmo rosto da ROBOFICINA (_NUCLEO_ROBOS).
import * as THREE from 'three';
import { Rosto } from './nucleo/rosto.js';
import { mat, caixa, cilindro, esfera, tubo, esteira } from './nucleo/pecas.js';
import { montarRoupa } from './roupas3d.js';
import { montarCorpoModelo } from './corpos_modelos.js';

export function montarForma(chave, forma) {
  if (forma.corpo.tipo === 'modelo') return montarCorpoModelo(chave, forma, forma.corpo); // corpos da fábrica (corpos_modelos.js)
  const p = forma.corpo, T = p.tam, c1 = new THREE.Color(p.cor).getHex(), c2 = new THREE.Color(p.cor2).getHex();
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const J = {}, luzes = [], rodas = [], esteiras = [];
  let rosto = null, tela = null, y = 0;
  const brilho = (cor) => mat(cor, { emissivo: cor, brilho: 1.2 });
  if (p.tipo === 'ovo') {
    const ovo = esfera(T / 2, mat(c1, { rugosidade: 0.3 }), 0.85, 1.15, 0.85); ovo.position.y = T * 0.58; corpo.add(ovo);
    for (let i = 0; i < 3; i++) { const faixa = new THREE.Mesh(new THREE.TorusGeometry(T * 0.43 - i * 2, 1.4, 8, 48), brilho(c2)); faixa.rotation.x = Math.PI / 2; faixa.position.y = T * (0.35 + i * 0.22); faixa.scale.set(1, 1, 1); corpo.add(faixa); luzes.push(faixa); }
    const janela = esfera(T * 0.16, mat(0x101018, { rugosidade: 0.1 }), 1, 0.8, 0.4); janela.position.set(0, T * 0.7, T * 0.36); corpo.add(janela);
    rosto = new Rosto('xodo', 256, 192); rosto.definir('sono');
    const texJ = new THREE.CanvasTexture(rosto.canvas); texJ.colorSpace = THREE.SRGBColorSpace;
    tela = new THREE.Mesh(new THREE.CircleGeometry(T * 0.14, 32), new THREE.MeshBasicMaterial({ map: texJ, toneMapped: false })); tela.position.set(0, T * 0.7, T * 0.425); corpo.add(tela);
    tela.userData.textura = texJ;
    J.cabeca = corpo;
    return finalizar();
  }
  // corpo HUMANOIDE (forma do Nerael): cabeça com rosto na tela, tronco, braços e pernas, auréola e luz no peito
  if (p.tipo === 'humanoide') {
    const pele = mat(c1, { rugosidade: 0.4 }), junta = mat(c2, { rugosidade: 0.5 }), tronco = new THREE.Group(); corpo.add(tronco); J.tronco = tronco;
    const tx = caixa(T * 0.52, T * 0.62, T * 0.3, pele, T * 0.1, 4); tx.position.y = T * 0.62; tronco.add(tx);
    const luz = esfera(T * 0.05, mat(c2, { emissivo: c2, brilho: 1 })); luz.position.set(0, T * 0.68, T * 0.16); tronco.add(luz); luzes.push(luz);
    const cinto = caixa(T * 0.54, T * 0.07, T * 0.32, junta, T * 0.02, 3); cinto.position.y = T * 0.34; tronco.add(cinto);
    const cab = esfera(T * 0.27, pele, 1, 0.95, 0.95); cab.position.y = T * 1.14; cab.userData.sensor = 'cabeca'; tronco.add(cab); J.cabeca = cab;
    const pescoco = cilindro(T * 0.07, T * 0.08, T * 0.1, junta, 16); pescoco.position.y = T * 0.97; tronco.add(pescoco);
    rosto = new Rosto(p.rosto || 'xodo', 384, 256); const tex = new THREE.CanvasTexture(rosto.canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const moldura = caixa(T * 0.42, T * 0.29, T * 0.02, mat(0x0a0a12, { rugosidade: 0.15, metal: 0.3 }), T * 0.06, 3); moldura.position.set(0, T * 1.14, T * 0.255); tronco.add(moldura);
    tela = new THREE.Mesh(new THREE.PlaneGeometry(T * 0.38, T * 0.25), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); tela.position.set(0, T * 1.14, T * 0.268); tela.userData.textura = tex; tronco.add(tela);
    for (const lado of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(lado * T * 0.34, T * 0.82, 0); tronco.add(o); J['braco_' + lado] = o; o.userData.lado = lado;
      const bc = cilindro(T * 0.055, T * 0.048, T * 0.34, pele, 14); bc.position.y = -T * 0.17; o.add(bc); const mao = esfera(T * 0.06, junta); mao.position.y = -T * 0.37; o.add(mao); const omb = esfera(T * 0.07, junta); o.add(omb);
      const q = new THREE.Group(); q.position.set(lado * T * 0.14, T * 0.32, 0); corpo.add(q); J['perna_' + lado] = q;
      const pe = cilindro(T * 0.07, T * 0.06, T * 0.3, pele, 14); pe.position.y = -T * 0.15; q.add(pe); const sapato = caixa(T * 0.14, T * 0.06, T * 0.22, junta, T * 0.02, 3); sapato.position.set(0, -T * 0.31, T * 0.04); q.add(sapato);
    }
    if (p.aura) { const aura = new THREE.Mesh(new THREE.TorusGeometry(T * 0.3, 2, 10, 48), brilho(0xffd36b)); aura.position.set(0, T * 1.14, -T * 0.16); tronco.add(aura); luzes.push(aura); J.aura = aura; }
    return finalizar();
  }
  // locomoção
  if (p.pernas || p.pes) {
    for (const lado of [-1, 1]) {
      const q = new THREE.Group(); q.position.set(lado * T * 0.2, T * (p.pernas ? 0.42 : 0.14), 0); corpo.add(q); J['perna_' + lado] = q;
      if (p.pernas) { const pe = caixa(T * 0.2, T * 0.34, T * 0.18, mat(c1), 3); pe.position.y = -T * 0.2; q.add(pe); }
      const pe = p.pernas ? caixa(T * 0.26, T * 0.09, T * 0.36, mat(c2), 3) : esfera(T * 0.13, mat(c2), 1, 0.55, 1.35);
      pe.position.set(0, p.pernas ? -T * 0.37 : -T * 0.07, T * 0.06); q.add(pe);
    }
    y = p.pernas ? T * 0.42 : T * 0.1;
  } else if (p.rodas) {
    for (const lado of [-1, 1]) { const r = new THREE.Group(); r.position.set(lado * T * 0.42, T * 0.16, 0); corpo.add(r); const rd = cilindro(T * 0.16, T * 0.16, T * 0.12, 0x24262a, 32); rd.rotation.z = Math.PI / 2; r.add(rd); rodas.push(r); }
    y = T * 0.14;
  } else if (p.esteira) {
    for (const lado of [-1, 1]) { const e = esteira(T * 0.12, T * 0.55, T * 0.13, c2, 28); e.position.set(lado * T * 0.42, T * 0.13, 0); corpo.add(e); esteiras.push(e); }
    y = T * 0.16;
  } else if (p.base) { const b = cilindro(T * 0.5, T * 0.54, 6, mat(c2), 48); b.position.y = 3; corpo.add(b); y = 6; }
  const tronco = new THREE.Group(); tronco.position.y = y; corpo.add(tronco); J.tronco = tronco;
  // cabeça-corpo (os bichinhos do XODÓ são "cabeçudos": a cabeça É o corpo, como num V-Pet)
  let cab;
  const H = T * 0.82;
  if (p.tipo === 'bola' || p.tipo === 'redonda') { cab = esfera(T / 2, mat(c1, { rugosidade: 0.35 }), 1, H / T * (p.tipo === 'bola' ? 1.0 : 0.95), 0.92); cab.position.y = H / 2; }
  else { cab = caixa(T, H, T * (p.tipo === 'tv' ? 0.62 : 0.86), mat(c1, { rugosidade: 0.4 }), T * (p.tipo === 'tv' ? 0.08 : 0.2), 4); cab.position.y = H / 2; }
  tronco.add(cab); cab.userData.sensor = 'cabeca';
  const frente = p.tipo === 'tv' ? T * 0.31 : (p.tipo === 'caixa' ? T * 0.43 : T * 0.46 * 0.92);
  const tl = T * (p.tipo === 'tv' ? 0.78 : 0.62), ta = tl * (p.tipo === 'tv' ? 0.62 : 0.7);
  rosto = new Rosto(p.rosto || 'xodo', 512, Math.round(512 * ta / tl));
  const tex = new THREE.CanvasTexture(rosto.canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const moldura = caixa(tl + 4, ta + 4, 2, mat(0x0a0a12, { rugosidade: 0.15, metal: 0.3 }), Math.min(tl, ta) * 0.18); moldura.position.set(0, H * (p.tipo === 'tv' ? 0.62 : 0.55), frente); tronco.add(moldura);
  tela = new THREE.Mesh(new THREE.PlaneGeometry(tl, ta), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); tela.position.set(0, H * (p.tipo === 'tv' ? 0.62 : 0.55), frente + 1.05); tronco.add(tela);
  tela.userData.textura = tex;
  if (p.bracos) for (const lado of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(lado * T * 0.5, H * 0.42, 0); tronco.add(o); J['braco_' + lado] = o; o.userData.lado = lado;
    const b = esfera(T * 0.1, mat(c2, { rugosidade: 0.4 }), 0.75, 1.8, 0.7); b.position.set(lado * T * 0.04, -T * 0.14, 0); o.add(b);
  }
  if (p.orelhas) for (const lado of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(lado * T * 0.3, H * 0.95, 0); tronco.add(o); J['orelha_' + lado] = o; o.userData.lado = lado;
    const m = cilindro(2, T * 0.11, T * 0.32, mat(c2), 20); m.position.y = T * 0.13; m.rotation.z = -lado * 0.3; m.scale.z = 0.5; o.add(m);
  }
  if (p.antena) {
    const ant = new THREE.Group(); ant.position.set(0, H, 0); tronco.add(ant); J.antena = ant;
    const haste = cilindro(1.2, 1.2, T * 0.32, 0x9aa0a8, 10); haste.position.y = T * 0.16; ant.add(haste);
    const bola = esfera(T * 0.07, brilho(c2)); bola.position.y = T * 0.34; ant.add(bola); luzes.push(bola);
  }
  if (p.fones) {
    for (const lado of [-1, 1]) { const cc = cilindro(T * 0.17, T * 0.17, T * 0.1, mat(c2), 32); cc.rotation.z = Math.PI / 2; cc.position.set(lado * T * 0.52, H * 0.6, 0); tronco.add(cc); }
    tronco.add(tubo([[-T * 0.52, H * 0.72, 0], [-T * 0.4, H * 1.05, 0], [0, H * 1.14, 0], [T * 0.4, H * 1.05, 0], [T * 0.52, H * 0.72, 0]], T * 0.035, mat(c2)));
  }
  // adornos das formas novas (01/12): óculos, chapéu, asinhas, coroa, capa, cauda e folhinha (peças do guarda-roupa servem de molde)
  const adorno = (id) => { const g2 = montarRoupa(id, T, H, frente, p.tipo); if (g2) { g2.userData.roupa = undefined; tronco.add(g2); } };
  if (p.oculos) adorno('oculos'); if (p.chapeu) adorno(p.chapeu === 'cartola' ? 'cartola' : 'boina'); if (p.asas) adorno('asinhas'); if (p.coroa) adorno('coroa'); if (p.capa) adorno('capa');
  if (p.cauda) { for (let i = 0; i < 4; i++) { const b = esfera(T * (0.11 - i * 0.02), mat(c2, { rugosidade: 0.5 })); b.position.set(0, H * (0.32 + i * 0.06), -T * (0.5 + i * 0.1)); tronco.add(b); } }
  if (p.helice) { const caule = cilindro(1.4, 1.4, T * 0.2, mat(0x4a9a58), 8); caule.position.y = H + T * 0.08; tronco.add(caule); for (const s of [-1, 1]) { const fo = esfera(T * 0.12, mat(c2, { rugosidade: 0.5 }), 1.5, 0.35, 0.8); fo.position.set(s * T * 0.12, H + T * 0.19, 0); fo.rotation.z = -s * 0.5; tronco.add(fo); J['folha_' + s] = fo; } }
  if (p.aura) { const aura = new THREE.Mesh(new THREE.TorusGeometry(T * 0.75, 2.4, 10, 64), brilho(0xffd36b)); aura.rotation.x = Math.PI / 2; aura.position.y = H * 0.5; tronco.add(aura); luzes.push(aura); J.aura = aura; }
  return finalizar();

  function finalizar() {
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.userData = { chave, J, luzes, rodas, esteiras, rosto, tela, altura: (p.tam || 50) * 1.2 };
    return g;
  }
}
