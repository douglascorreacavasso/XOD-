// corpos_modelos.js — monta em 3D os corpos da FÁBRICA (corpos_v2.js): formatos novos e corpos modulares (parte de baixo × parte de cima).
// Escrito pelo Claude em 06/12/2026 (infraestrutura). Lê peças geométricas (rbox, cyl, tcyl, sph, cap, tor, tela) e grupos de animação.
// A evolução continua mandando nas CORES ($1 = cor do corpo, $2 = cor do detalhe) e no tamanho; o formato vem do corpo escolhido.
import * as THREE from 'three';
import { Rosto } from './nucleo/rosto.js';
import { mat, caixa } from './nucleo/pecas.js';
import { CORPOS_V2 } from './corpos_v2.js';

export const POR_ID = Object.fromEntries(CORPOS_V2.map(c => [c.id, c]));
export const ehModelo = (id) => typeof id === 'string' && Object.hasOwn(POR_ID, id);

const GRAUS = Math.PI / 180;
const cacheGeo = new Map();
const geo = (chave, fab) => { if (!cacheGeo.has(chave)) cacheGeo.set(chave, fab()); return cacheGeo.get(chave); };

// cilindro com borda arredondada (sólido de revolução com perfil em arco)
function cilArredondado(r1, r2, h, raio) {
  const r = Math.max(0, Math.min(raio, r1 * 0.98, r2 * 0.98, h * 0.49)); if (r < h * 0.02) return new THREE.CylinderGeometry(r1, r2, h, 36);
  const pts = []; const hh = h / 2; const N = 5;
  pts.push(new THREE.Vector2(0.0001, -hh));
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * (Math.PI / 2); pts.push(new THREE.Vector2(r1 - r + Math.cos(a) * r, -hh + r + Math.sin(a) * r)); }
  for (let i = 0; i <= N; i++) { const a = (i / N) * (Math.PI / 2); pts.push(new THREE.Vector2(r2 - r + Math.cos(a) * r, hh - r + Math.sin(a) * r)); }
  pts.push(new THREE.Vector2(0.0001, hh));
  return new THREE.LatheGeometry(pts, 40);
}

function corDe(c, c1, c2) { return c === '$1' ? c1 : (c === '$2' ? c2 : new THREE.Color(c).getHex()); }

function malha(p, K, c1, c2) {
  const g = p.g || 0, cor = corDe(p.c, c1, c2);
  const mt = g > 0 ? mat(cor, { emissivo: cor, brilho: 0.8 + g * 0.8, rugosidade: 0.3 }) : mat(cor, { rugosidade: 0.42 });
  let o;
  const S = p.s;
  if (p.k === 'rbox') o = caixa(S[0] * 2 * K, S[1] * 2 * K, S[2] * 2 * K, mt, (p.r || 0) * K, 3);
  else if (p.k === 'cyl') o = new THREE.Mesh(geo(`cyl${S[0]}_${S[1]}_${p.r}`, () => cilArredondado(S[0] * K, S[0] * K, S[1] * 2 * K, (p.r || 0) * K)), mt);
  else if (p.k === 'tcyl') o = new THREE.Mesh(geo(`tcy${S[0]}_${S[1]}_${S[2]}_${p.r}`, () => cilArredondado(S[1] * K, S[0] * K, S[2] * 2 * K, (p.r || 0) * K)), mt);
  else if (p.k === 'sph') { o = new THREE.Mesh(geo('esf', () => new THREE.SphereGeometry(1, 36, 26)), mt); o.scale.set(S[0] * K, S[1] * K, S[2] * K); }
  else if (p.k === 'tor') { o = new THREE.Mesh(new THREE.TorusGeometry(S[0] * K, S[1] * K, 10, 44), mt); o.rotation.x = Math.PI / 2; const w = new THREE.Group(); w.add(o); o = w; }
  else if (p.k === 'cap') {
    const a = new THREE.Vector3(...p.a).multiplyScalar(K), b = new THREE.Vector3(...p.b).multiplyScalar(K), d = b.clone().sub(a), L = d.length(), r = S[0] * K;
    const cm = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, L - 2 * r), 6, 16), mt);
    cm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    cm.position.copy(a.clone().add(b).multiplyScalar(0.5)); cm.userData.absoluto = true; return cm;
  } else return null;
  if (p.rot && (p.rot[0] || p.rot[1] || p.rot[2])) {
    const e = new THREE.Euler(p.rot[0] * GRAUS, p.rot[1] * GRAUS, p.rot[2] * GRAUS, 'YXZ');
    if (p.k === 'tor') { const w2 = new THREE.Group(); w2.rotation.copy(e); w2.add(o); o = w2; } else o.setRotationFromEuler(e);
  }
  o.position.set(p.p[0] * K, p.p[1] * K, p.p[2] * K); return o;
}

// monta o corpo. forma = {corpo:{cor, cor2, tam, rosto, modelo}} (corpo.modelo = id da fábrica)
export function montarCorpoModelo(chave, forma, p) {
  const spec = POR_ID[p.modelo]; const T = p.tam || 70, K = T * 1.0;
  const c1 = new THREE.Color(p.cor).getHex(), c2 = new THREE.Color(p.cor2).getHex();
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const J = {}, luzes = [], rodas = [], esteiras = [];
  const grupos = {};
  for (const [nome, gd] of Object.entries(spec.grupos || {})) {
    const gr = new THREE.Group(); gr.position.set(gd.pv[0] * K, gd.pv[1] * K, gd.pv[2] * K); corpo.add(gr); grupos[nome] = gr;
    gr.userData.lado = gd.lado || 1;
    if (gd.anim === 'roda') rodas.push(gr);
    else if (gd.anim === 'perna' || gd.anim === 'braco' || gd.anim === 'garra') { J[`${gd.anim}_${nome}_${(gd.lado || 1) < 0 ? '-1' : '1'}`] = gr; }
  }
  let rosto = null, tela = null, topo = 0;
  for (const pc of spec.pecas) {
    const pai = pc.j && grupos[pc.j] ? grupos[pc.j] : corpo;
    const off = pai === corpo ? null : grupos[pc.j].position;
    topo = Math.max(topo, (pc.p?.[1] || 0) + (pc.s?.[1] || 0));
    if (pc.k === 'tela') {
      const w = pc.s[0] * 2 * K, h = pc.s[1] * 2 * K;
      rosto = new Rosto(p.rosto || 'xodo', 512, Math.round(512 * h / w));
      try { rosto.definir('feliz'); } catch (e) { /* rosto padrão */ }
      const tex = new THREE.CanvasTexture(rosto.canvas); tex.colorSpace = THREE.SRGBColorSpace;
      const mold = caixa(w + 3, h + 3, 2, mat(0x0a0a12, { rugosidade: 0.15, metal: 0.3 }), Math.min(w, h) * 0.18);
      tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); tela.userData.textura = tex;
      const pos = new THREE.Vector3(pc.p[0] * K, pc.p[1] * K, pc.p[2] * K); if (off) pos.sub(off);
      mold.position.copy(pos); tela.position.copy(pos).add(new THREE.Vector3(0, 0, 1.05)); pai.add(mold); pai.add(tela);
      continue;
    }
    const mesh = malha(pc, K, c1, c2); if (!mesh) continue;
    if (off) mesh.position.sub(off);
    pai.add(mesh);
    if ((pc.g || 0) > 0 && mesh.material) luzes.push(mesh);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { chave, J, luzes, rodas, esteiras, rosto, tela, altura: topo * K * 1.15 };
  return g;
}
