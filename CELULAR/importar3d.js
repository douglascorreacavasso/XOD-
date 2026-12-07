// importar3d.js — lê objetos 3D (OBJ, STL e GLB) para o quartinho do XODÓ. Sem bibliotecas de fora, sem THREE: devolve só números.
// Escrito pelo Claude em 01/12/2026 (infraestrutura). Cada leitor devolve { pos: Float32Array (x,y,z de cada triângulo, 9 por triângulo) }.
// Tudo é defensivo: arquivo estranho, truncado ou gigante vira erro claro, nunca trava o programa.
export const LIMITE_TRIANGULOS = 60000;
export const LIMITE_BYTES = 40 * 1024 * 1024;

function conferir(pos, nome) {
  if (!pos || pos.length < 9) throw new Error(`${nome}: não achei nenhum triângulo no arquivo`);
  if (pos.length / 9 > LIMITE_TRIANGULOS) throw new Error(`${nome}: modelo com ${Math.round(pos.length / 9)} triângulos; o máximo é ${LIMITE_TRIANGULOS}. Reduza o modelo (decimar) e tente de novo`);
  for (let i = 0; i < pos.length; i++) if (!Number.isFinite(pos[i])) throw new Error(`${nome}: o arquivo tem números inválidos`);
  return { pos, triangulos: pos.length / 9 };
}

export function lerOBJ(texto) {
  const v = [], out = [];
  for (const bruta of String(texto).split(/\r?\n/)) {
    const l = bruta.trim(); if (!l || l[0] === '#') continue;
    if (l.startsWith('v ')) { const a = l.split(/\s+/).slice(1, 4).map(Number); if (a.length === 3) v.push(a); }
    else if (l.startsWith('f ')) {
      const idx = l.split(/\s+/).slice(1).map(t => { const n = parseInt(t.split('/')[0], 10); return n < 0 ? v.length + n : n - 1; });
      if (idx.some(i => !(i >= 0 && i < v.length))) continue;
      for (let k = 1; k + 1 < idx.length; k++) for (const i of [idx[0], idx[k], idx[k + 1]]) out.push(v[i][0], v[i][1], v[i][2]);
    }
    if (out.length > LIMITE_TRIANGULOS * 9 * 2) break;
  }
  return conferir(Float32Array.from(out), 'OBJ');
}

export function lerSTL(buf) {
  const dv = new DataView(buf), n = dv.byteLength >= 84 ? dv.getUint32(80, true) : 0;
  if (dv.byteLength === 84 + 50 * n && n > 0) {      // binário
    if (n > LIMITE_TRIANGULOS * 2) throw new Error(`STL: triângulos demais (${n})`);
    const pos = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) pos[i * 9 + k] = dv.getFloat32(84 + i * 50 + 12 + k * 4, true);
    return conferir(pos, 'STL');
  }
  const t = new TextDecoder().decode(new Uint8Array(buf)), out = [];     // texto
  for (const m of t.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) out.push(+m[1], +m[2], +m[3]);
  return conferir(Float32Array.from(out.slice(0, Math.floor(out.length / 9) * 9)), 'STL');
}

export function lerGLB(buf) {
  const dv = new DataView(buf); if (dv.byteLength < 20 || dv.getUint32(0, true) !== 0x46546C67) throw new Error('GLB: não é um arquivo glTF binário');
  let off = 12, json = null, bin = null;
  while (off + 8 <= dv.byteLength) { const len = dv.getUint32(off, true), tipo = dv.getUint32(off + 4, true), ini = off + 8;
    if (tipo === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, ini, len))); else if (tipo === 0x004E4942) bin = new DataView(buf, ini, len);
    off = ini + len + ((4 - (len % 4)) % 4); }
  if (!json || !bin) throw new Error('GLB: faltou a parte de dados (precisa ser GLB com os dados embutidos)');
  const compN = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, tipoN = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const ler = (ac, i) => { const A = json.accessors[ac], V = json.bufferViews[A.bufferView], n = tipoN[A.type], tam = compN[A.componentType], passo = V.byteStride || n * tam, base = (V.byteOffset || 0) + (A.byteOffset || 0) + i * passo;
    const g = (k) => A.componentType === 5126 ? bin.getFloat32(base + k * 4, true) : A.componentType === 5125 ? bin.getUint32(base + k * 4, true) : A.componentType === 5123 ? bin.getUint16(base + k * 2, true) : bin.getUint8(base + k);
    return n === 1 ? g(0) : [...Array(n).keys()].map(g); };
  const out = [];
  for (const malha of json.meshes || []) for (const pr of malha.primitives || []) {
    if (pr.mode !== undefined && pr.mode !== 4) continue; const P = pr.attributes && pr.attributes.POSITION; if (P === undefined) continue;
    const nv = json.accessors[P].count, ni = pr.indices !== undefined ? json.accessors[pr.indices].count : nv;
    if (ni / 3 > LIMITE_TRIANGULOS * 2) throw new Error('GLB: triângulos demais');
    for (let i = 0; i + 2 < ni; i += 3) for (let k = 0; k < 3; k++) { const vi = pr.indices !== undefined ? ler(pr.indices, i + k) : i + k; if (!(vi >= 0 && vi < nv)) throw new Error('GLB: índice fora do arquivo'); out.push(...ler(P, vi)); }
  }
  return conferir(Float32Array.from(out), 'GLB');
}

export function lerArquivo3D(nome, buf) {
  if (!(buf instanceof ArrayBuffer) || buf.byteLength === 0) throw new Error('arquivo vazio');
  if (buf.byteLength > LIMITE_BYTES) throw new Error('arquivo grande demais (máximo 40 MB)');
  const ext = String(nome).toLowerCase().split('.').pop();
  if (ext === 'obj') return lerOBJ(new TextDecoder().decode(new Uint8Array(buf)));
  if (ext === 'stl') return lerSTL(buf);
  if (ext === 'glb') return lerGLB(buf);
  throw new Error('formato .' + ext + ' ainda não: use OBJ, STL ou GLB');
}

// características do modelo: tamanho relativo e quanto é alongado (maior lado / soma dos lados), ambos 0..1
export function medir(pos) {
  const mn = [1e30, 1e30, 1e30], mx = [-1e30, -1e30, -1e30];
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
  const d = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]], maior = Math.max(...d, 1e-9), soma = d[0] + d[1] + d[2] || 1e-9;
  return { dim: d, min: mn, max: mx, alongado: Math.max(0, Math.min(1, (maior / soma - 0.34) / 0.66)) };
}
