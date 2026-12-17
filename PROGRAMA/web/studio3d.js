// studio3d.js — monta em 3D um mundo do XODÓ Studio já conferido (studio_dados.js). 06/12/2026.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ESCALA } from './studio_dados.js';
import { eixoRampa } from './rampa_v6.js';

function geometria(p, E) {
  const w = p.w * E, h = p.h * E, d = p.d * E;
  switch (p.tipo) {
    case 'cylinder': return new THREE.CylinderGeometry(w / 2, w / 2, h, 24);
    case 'hexprism': return new THREE.CylinderGeometry(w / 2, w / 2, h, 6);
    case 'sphere': { const g = new THREE.SphereGeometry(0.5, 20, 14); g.scale(w, h, d); return g; }
    case 'cone': return new THREE.ConeGeometry(w / 2, h, 24);
    case 'rounded': return new RoundedBoxGeometry(w, h, d, 3, Math.max(0.5, Math.min(w, h, d) * 0.22));
    case 'ramp': { const native=eixoRampa(p)==='-Z',length=native?d:w,width=native?w:d;const s=new THREE.Shape();s.moveTo(-length/2,0);s.lineTo(length/2,0);s.lineTo(length/2,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:width,bevelEnabled:false});g.translate(0,-h/2,-width/2);if(native)g.rotateY(Math.PI/2);return g; }
    default: return new THREE.BoxGeometry(w, h, d);
  }
}
export function montarMundo3D(mundo, E = ESCALA) {
  const grupo = new THREE.Group(), mats = new Map(); grupo.userData.pecasPorId=new Map();
  for (const p of mundo.pecas) {
    let m = mats.get(p.cor); if (!m) { m = new THREE.MeshStandardMaterial({ color: new THREE.Color(p.cor), roughness: 0.72, metalness: 0.02 }); mats.set(p.cor, m); }
    const mesh = new THREE.Mesh(geometria(p, E), m); mesh.position.set(p.x * E, (p.y + p.h / 2) * E, p.z * E); mesh.rotation.y = (p.rot || 0) * Math.PI / 180; /* Y-up do Studio e das caixas OBB */ mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.peca = p.nome || p.tipo; grupo.add(mesh); grupo.userData.pecasPorId.set(p.id,mesh);
  }
  grupo.userData.liberar = () => { grupo.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); for (const m of mats.values()) m.dispose(); };
  return grupo;
}
