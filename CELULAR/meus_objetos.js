// meus_objetos.js — objetos que o doug cria no quartinho do XODÓ: formas prontas, desenho (contorno vira 3D) e arquivos 3D (OBJ, STL, GLB).
// Escrito pelo Claude em 01/12/2026 (infraestrutura). Cada objeto vira uma "spec" pequena (salva à parte) que sempre reconstrói a mesma malha.
import * as THREE from 'three';
import { lerArquivo3D, medir } from './importar3d.js';

export const FORMAS_PRONTAS = [['esfera', 'Bola'], ['cubo', 'Bloco'], ['cilindro', 'Lata'], ['cone', 'Cone'], ['argola', 'Argola']];
const tamMundo = t => 24 + 66 * Math.max(0, Math.min(1, t));          // tamanho 0..1 → 24..90 unidades
const material = (cor) => new THREE.MeshStandardMaterial({ color: new THREE.Color(cor || '#ffb3d1'), roughness: 0.5, metalness: 0.05 });

export function b64DePos(f32) { const u = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
export function posDeB64(b64) { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); }

function assentar(g, alvo) {          // centraliza em x/z, apoia no chão e ajusta ao tamanho alvo
  const caixa = new THREE.Box3().setFromObject(g), tam = new THREE.Vector3(); caixa.getSize(tam);
  const k = alvo / Math.max(tam.x, tam.y, tam.z, 1e-6); g.scale.multiplyScalar(k);
  const c2 = new THREE.Box3().setFromObject(g), c = new THREE.Vector3(); c2.getCenter(c);
  g.position.x -= c.x; g.position.z -= c.z; g.position.y -= c2.min.y;
  const pai = new THREE.Group(); pai.add(g); return pai;
}

export function montarObjeto(spec) {
  const t = tamMundo(spec.tamanho), cor = spec.cor || '#ffb3d1';
  let malha;
  if (spec.tipo === 'prim') {
    const geo = { esfera: () => new THREE.SphereGeometry(0.5, 32, 22), cubo: () => new THREE.BoxGeometry(1, 1, 1), cilindro: () => new THREE.CylinderGeometry(0.4, 0.4, 1, 28),
      cone: () => new THREE.ConeGeometry(0.5, 1, 28), argola: () => new THREE.TorusGeometry(0.4, 0.13, 14, 36) }[spec.forma] || (() => new THREE.BoxGeometry(1, 1, 1));
    malha = new THREE.Mesh(geo(), material(cor));
    if (spec.forma === 'argola') malha.rotation.x = Math.PI / 2;
  } else if (spec.tipo === 'desenho') {
    const grupo = new THREE.Group(), caminhos = spec.caminhos || (spec.pontos ? [{ pontos: spec.pontos }] : []);
    for (const camada of caminhos) {
      const pts = (camada.pontos || []).map(([x, y]) => new THREE.Vector2(x, -y)); if (pts.length < 3) continue;
      const forma = new THREE.Shape(pts), prof = Math.max(0.08, camada.espessura || spec.espessura || 0.35);
      const geo = new THREE.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 });
      geo.center(); const parte = new THREE.Mesh(geo, material(camada.cor || cor)); parte.position.z = camada.profundidade || 0; grupo.add(parte);
    }
    if (!grupo.children.length) throw new Error('desenho com pontos de menos');
    malha = grupo;
  } else if (spec.tipo === 'modelo') {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(posDeB64(spec.posB64), 3)); geo.computeVertexNormals();
    malha = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: 0.55, side: THREE.DoubleSide }));
  } else throw new Error('tipo de objeto desconhecido');
  const g = assentar(malha, spec.tipo === 'prim' && spec.forma === 'cubo' ? t * 0.8 : t);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.raio = t * 0.7;
  return g;
}

let contador = 0;
const idNovo = () => 'u_' + Date.now().toString(36) + (contador++);
export function specPrimitiva({ forma, tamanho, cor, nome }) { return { id: idNovo(), tipo: 'prim', forma, tamanho, alongado: forma === 'cilindro' ? 0.5 : 0.2, cor, nome: String(nome || 'Objeto').slice(0, 24) }; }

// desenho: lista de pontos (0..1) do contorno → normaliza para -0.5..0.5, simplifica e garante área
export function specDesenho({ pontos, caminhos, tamanho, cor, nome, espessura }) {
  const entrada = Array.isArray(caminhos) ? caminhos : [{ pontos }], todas = entrada.flatMap(c => c?.pontos || []);
  if (todas.length < 5) throw new Error('desenhe uma ou mais formas maiores');
  let xs = todas.map(p => +p[0]), ys = todas.map(p => +p[1]); if ([...xs, ...ys].some(v => !Number.isFinite(v))) throw new Error('desenho inválido');
  const mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys), w = mxx - mnx, h = mxy - mny; if (w < 0.05 || h < 0.05) throw new Error('desenho pequeno demais');
  const k = 1 / Math.max(w, h), norm = entrada.map((camada, i) => { const out=[]; for (const [x,y] of camada.pontos||[]) { const q=[(x-(mnx+mxx)/2)*k,(y-(mny+mxy)/2)*k],u=out[out.length-1]; if(!u||Math.hypot(q[0]-u[0],q[1]-u[1])>.012) out.push([+q[0].toFixed(4),+q[1].toFixed(4)]); } return { pontos:out.slice(0,500), cor:camada.cor||cor, espessura:+camada.espessura||espessura||.35, profundidade:+camada.profundidade||i*.025 }; }).filter(c=>c.pontos.length>=3);
  if (!norm.length) throw new Error('desenho simples demais');
  return { id:idNovo(), tipo:'desenho', caminhos:norm, pontos:norm[0].pontos, tamanho, cor, espessura:espessura||.35, alongado:Math.max(0,Math.min(1,(Math.max(w,h)/(w+h)-.5)*2)), nome:String(nome||'Desenho').slice(0,24) };
}

export async function specDeArquivo(arquivo, { tamanho = 0.55, cor = '#b9c9ff' } = {}) {
  const buf = await arquivo.arrayBuffer(), { pos } = lerArquivo3D(arquivo.name, buf), m = medir(pos);
  // centraliza e normaliza para caber em 1 unidade, depois guarda só isso (as coordenadas originais não importam)
  const esc = 1 / Math.max(m.dim[0], m.dim[1], m.dim[2], 1e-9), q = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) q[i + k] = (pos[i + k] - (m.min[k] + m.max[k]) / 2) * esc;
  if (q.length / 9 > 12000) throw new Error(`modelo com ${Math.round(q.length / 9)} triângulos: para guardar no quarto use até 12 000 (reduza no Blender ou no SCAN3D)`);
  return { id: idNovo(), tipo: 'modelo', posB64: b64DePos(q), tamanho, cor, alongado: m.alongado, nome: String(arquivo.name).replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 24) || 'Modelo 3D', triangulos: q.length / 9 };
}

// o que o cérebro enxerga do objeto criado
export const comoObjeto = (spec) => ({ id: spec.id, nome: spec.nome, cat: 'custom', forma: spec.tipo === 'prim' ? spec.forma : (spec.tipo === 'desenho' ? 'cone' : 'modelo'), tamanho: spec.tamanho, alongado: spec.alongado });
