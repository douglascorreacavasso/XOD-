// roupas3d.js — monta em 3D as peças do guarda-roupa e põe no corpo do XODÓ (01/12/2026). Só peças simples (formas básicas), cores suaves, sem listras.
import * as THREE from 'three';
import { ROUPA_POR_ID } from './roupas.js';

const M = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: o.r ?? 0.6, metalness: o.m ?? 0 });
const colocar = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const esf = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); m.scale.set(sx, sy, sz); return m; };
const cil = (r1, r2, h, mat, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
const tor = (r, t, mat, arc = Math.PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 36, arc), mat);

// u = tamanho do corpo (corpo.tam); H = altura da cabeça; F = distância do rosto até a frente
export function montarRoupa(id, u, H, F, tipo) {
  const r = ROUPA_POR_ID[id]; if (!r) return null; const g = new THREE.Group(), m = M(r.cor), escuro = M('#33303c'), claro = M('#ffffff');
  const telaY = H * (tipo === 'tv' ? 0.62 : 0.55), topo = H;
  switch (id) {
    case 'laco': g.add(colocar(esf(u * 0.08, m, 1.6, 1, 0.8), -u * 0.1, topo + u * 0.04, u * 0.05, 0, 0, 0.5), colocar(esf(u * 0.08, m, 1.6, 1, 0.8), u * 0.1, topo + u * 0.04, u * 0.05, 0, 0, -0.5), colocar(esf(u * 0.045, M('#ff6fa6')), 0, topo + u * 0.04, u * 0.05)); break;
    case 'cartola': g.add(colocar(cil(u * 0.26, u * 0.26, u * 0.03, escuro), 0, topo + u * 0.01, 0), colocar(cil(u * 0.17, u * 0.17, u * 0.26, escuro), 0, topo + u * 0.14, 0), colocar(cil(u * 0.175, u * 0.175, u * 0.04, m), 0, topo + u * 0.06, 0)); break;
    case 'boina': g.add(colocar(esf(u * 0.24, m, 1, 0.38, 1), u * 0.04, topo + u * 0.03, 0, 0, 0, -0.15), colocar(cil(u * 0.015, u * 0.015, u * 0.07, m), u * 0.04, topo + u * 0.11, 0)); break;
    case 'gorro': g.add(colocar(new THREE.Mesh(new THREE.ConeGeometry(u * 0.2, u * 0.3, 24), m), 0, topo + u * 0.12, 0), colocar(tor(u * 0.19, u * 0.035, M('#ffffff')), 0, topo + u * 0.0, 0, Math.PI / 2), colocar(esf(u * 0.05, M('#ffffff')), 0, topo + u * 0.28, 0)); break;
    case 'coroa': g.add(colocar(cil(u * 0.17, u * 0.19, u * 0.09, m), 0, topo + u * 0.03, 0)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(colocar(new THREE.Mesh(new THREE.ConeGeometry(u * 0.035, u * 0.09, 8), m), Math.cos(a) * u * 0.17, topo + u * 0.1, Math.sin(a) * u * 0.17)); } break;
    case 'capacete': g.add(colocar(new THREE.Mesh(new THREE.SphereGeometry(u * 0.26, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m), 0, topo - u * 0.02, 0), colocar(cil(u * 0.28, u * 0.28, u * 0.02, M('#f0f0f0')), 0, topo - u * 0.02, 0), colocar(esf(u * 0.04, M('#fff6c0')), 0, topo + u * 0.2, u * 0.1)); break;
    case 'tiara_flores': for (let i = 0; i < 7; i++) { const a = (i / 7 - 0.5) * Math.PI * 1.1; g.add(colocar(esf(u * 0.045, i % 2 ? m : M('#ffe080')), Math.sin(a) * u * 0.27, topo + u * 0.02 + Math.cos(a) * u * 0.04, Math.cos(a) * u * 0.12)); } break;
    case 'chapeu_cogu': g.add(colocar(esf(u * 0.27, m, 1, 0.55, 1), 0, topo + u * 0.04, 0), ...[[-0.1, 0.08, 0.15], [0.12, 0.1, 0.08], [0, 0.12, -0.12]].map(([x, y, z]) => colocar(esf(u * 0.04, claro), x * u, topo + y * u, z * u))); break;
    case 'oculos': for (const s of [-1, 1]) g.add(colocar(tor(u * 0.075, u * 0.013, escuro), s * u * 0.13, telaY + u * 0.1, F + 3)); g.add(colocar(cil(u * 0.01, u * 0.01, u * 0.07, escuro), 0, telaY + u * 0.1, F + 3, 0, 0, Math.PI / 2)); break;
    case 'oculos_sol': for (const s of [-1, 1]) g.add(colocar(cil(u * 0.08, u * 0.08, u * 0.015, M('#22202a', { r: 0.2 })), s * u * 0.13, telaY + u * 0.1, F + 3, Math.PI / 2)); g.add(colocar(cil(u * 0.01, u * 0.01, u * 0.07, escuro), 0, telaY + u * 0.1, F + 3, 0, 0, Math.PI / 2)); break;
    case 'bigode': for (const s of [-1, 1]) g.add(colocar(esf(u * 0.07, m, 1.6, 0.5, 0.6), s * u * 0.07, telaY - u * 0.09, F + 4, 0, 0, s * 0.3)); break;
    case 'mascara': g.add(colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.5, u * 0.11, u * 0.015), m), 0, telaY + u * 0.1, F + 3)); break;
    case 'cachecol': g.add(colocar(tor(u * 0.44, u * 0.05, m), 0, H * 0.1, 0, Math.PI / 2), colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.1, u * 0.28, u * 0.025), m), u * 0.18, H * 0.0, F * 0.85, 0, 0, 0.1)); break;
    case 'gravata': g.add(colocar(esf(u * 0.07, m, 1.6, 1, 0.7), -u * 0.09, H * 0.1, F * 0.95, 0, 0, 0.3), colocar(esf(u * 0.07, m, 1.6, 1, 0.7), u * 0.09, H * 0.1, F * 0.95, 0, 0, -0.3), colocar(esf(u * 0.04, M('#ffffff')), 0, H * 0.1, F * 0.97)); break;
    case 'colar': g.add(colocar(tor(u * 0.4, u * 0.012, m), 0, H * 0.14, 0, Math.PI / 2 + 0.1), colocar(cil(u * 0.05, u * 0.05, u * 0.02, m, 8), 0, H * 0.06, F * 0.9, Math.PI / 2)); break;
    case 'capa': g.add(colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.7, H * 0.8, u * 0.02), m), 0, H * 0.45, -u * 0.46, 0.12), colocar(tor(u * 0.2, u * 0.02, m, Math.PI), 0, H * 0.82, -u * 0.3, 0, 0, Math.PI)); break;
    case 'mochila': g.add(colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.38, u * 0.4, u * 0.18), m), 0, H * 0.45, -u * 0.5), colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.26, u * 0.14, u * 0.06), M('#ffffff')), 0, H * 0.38, -u * 0.6)); break;
    case 'asinhas': for (const s of [-1, 1]) g.add(colocar(esf(u * 0.2, M(r.cor), 0.3, 1.2, 0.8), s * u * 0.32, H * 0.6, -u * 0.46, 0, s * 0.3, s * 0.4)); break;
    case 'medalha': g.add(colocar(cil(u * 0.07, u * 0.07, u * 0.02, m, 20), -u * 0.18, H * 0.2, F * 0.95, Math.PI / 2), colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.05, u * 0.12, u * 0.015), M('#e07a8a')), -u * 0.18, H * 0.29, F * 0.95)); break;
    case 'colete': g.add(colocar(new THREE.Mesh(new THREE.BoxGeometry(u * 0.8, H * 0.35, u * 0.08), m), 0, H * 0.18, F * 0.7)); break;
    case 'flor': for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(colocar(esf(u * 0.03, m), -u * 0.18 + Math.cos(a) * u * 0.04, H * 0.2 + Math.sin(a) * u * 0.04, F * 0.97)); } g.add(colocar(esf(u * 0.025, M('#e8a030')), -u * 0.18, H * 0.2, F * 0.98)); break;
    case 'estrela': g.add(colocar(new THREE.Mesh(new THREE.OctahedronGeometry(u * 0.06), m), -u * 0.18, H * 0.2, F * 0.97, 0, 0, Math.PI / 4)); break;
    default: return null;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData.roupa = id; return g;
}

// põe as peças vestidas no corpo montado (modelo = grupo devolvido por montarForma; params = FORMAS[forma].corpo)
// no corpo humanoide as peças (feitas para o corpo "cabeça-corpo") precisam subir/descer e encolher para caber em cabeça, pescoço, peito e costas
function ajustarHumanoide(g, slot, u) {
  if (slot === 'cabeca') g.position.y += u * 0.56;
  else if (slot === 'rosto') { g.position.y += u * 0.67; g.position.z += u * 0.02; }
  else if (slot === 'pescoco') { g.scale.set(0.45, 1, 0.45); g.position.y += u * 0.84; }
  else if (slot === 'costas') { g.scale.set(0.75, 1, 1); g.position.y += u * 0.33; g.position.z += u * 0.3; }
  else if (slot === 'peito') { g.position.y += u * 0.5; g.position.z -= u * 0.08; }
}
export function aplicarRoupas(modelo, params, vestido) {
  const J = modelo && modelo.userData && modelo.userData.J; const alvo = J && J.tronco; if (!alvo) return 0;
  for (const c of [...alvo.children]) if (c.userData && c.userData.roupa) alvo.remove(c);
  const hum = params.tipo === 'humanoide', u = params.tam, H = u * 0.82, F = hum ? u * 0.25 : (params.tipo === 'tv' ? u * 0.31 : (params.tipo === 'caixa' ? u * 0.43 : u * 0.46 * 0.92)); let n = 0;
  for (const id of Object.values(vestido || {})) { const g = montarRoupa(id, u, H, F, hum ? 'bola' : params.tipo); if (g) { if (hum) ajustarHumanoide(g, ROUPA_POR_ID[id].slot, u); alvo.add(g); n++; } }
  return n;
}
