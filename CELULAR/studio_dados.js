// studio_dados.js — lê e confere os mundos do XODÓ Studio (formato V33) e calcula colisões do bichinho (06/12/2026). Lógica pura (Node e navegador).
// Escala: 1 unidade do Studio = ESCALA unidades da cena do XODÓ. y é a BASE da peça; x e z são o centro. Arquivo estranho ou gigante vira erro claro.
import { eixoRampaMundo } from './rampa_v6.js';
export const ESCALA = 40;
export const LIMITE_PECAS = 5000;
export const TIPOS = ['box', 'slab', 'cylinder', 'sphere', 'cone', 'rounded', 'hexprism', 'ramp'];
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
// Dados funcionais permanecem separados da representação normalizada; não implica execução de regras.
const copiaJSON = v => JSON.parse(JSON.stringify(v));
const cor = (c) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#9aa3b8');

export function validarMundo(w) {
  if (!w || typeof w !== 'object' || !Array.isArray(w.objects)) return { ok: false, erro: 'não parece um mundo do Studio (faltam as peças)' };
  if (w.objects.length === 0) return { ok: false, erro: 'o mundo não tem peças' };
  if (w.objects.length > LIMITE_PECAS) return { ok: false, erro: `peças demais (${w.objects.length}; o máximo é ${LIMITE_PECAS})` };
  const area = Math.max(2, Math.min(1000, num(w.area, 30))), pecas = [];
  for (const o of w.objects) {
    if (!o || typeof o !== 'object') continue; const w0 = num(o.w), h0 = num(o.h), d0 = num(o.d);
    if (!(w0 > 0 && h0 > 0 && d0 > 0) || w0 > 2000 || h0 > 2000 || d0 > 2000) continue;
    pecas.push({ id: String(o.id || '').slice(0, 60), tipo: TIPOS.includes(o.type) ? o.type : 'box', nome: String(o.name || '').slice(0, 60), x: num(o.x), y: num(o.y), z: num(o.z), w: w0, h: h0, d: d0, rot: num(o.rot), ...(o.type==='ramp'?{rampAxis:eixoRampaMundo(String(w.id||'mundo').slice(0,60))}:{}), cor: cor(o.color), regra: !!(o.rule || o.knowledge || o.creature || o.economy), origem: copiaJSON(o) });
  }
  if (!pecas.length) return { ok: false, erro: 'nenhuma peça válida' };
  const sp = (w.portal && w.portal.spawn) || {}; const regras = w.worldRules && typeof w.worldRules === 'object' ? w.worldRules : {};
  return { ok: true, mundo: { id: String(w.id || 'mundo').slice(0, 60), nome: String(w.name || 'Mundo do Studio').slice(0, 120), area, pecas, metadados: copiaJSON(Object.fromEntries(Object.entries(w).filter(([k]) => k !== 'objects'))), spawn: { x: num(sp.x), y: num(sp.y), z: num(sp.z), yaw: num(sp.yaw) },
    entradaMoedas: Math.max(0, Math.min(1000, Math.floor(num(regras.entryCoins, 0)))), objetivo: String((w.catalogMeta && w.catalogMeta.objective) || '').slice(0, 200), descricao: String((w.catalogMeta && w.catalogMeta.description) || '').slice(0, 200) } };
}
// caixas (AABB) em unidades da cena; peças que giram 90° trocam largura e profundidade
export function caixasDoMundo(mundo, escala = ESCALA) {
  return mundo.pecas.filter(p=>p.origem?.rule?.solid!==false).map(p => {
    const w=p.w*escala,d=p.d*escala,ang=(p.rot||0)*Math.PI/180,cos=Math.cos(ang),sin=Math.sin(ang);
    const radial=['cylinder','hexprism','sphere','cone'].includes(p.tipo);
    // Cilindro/cone/prisma são renderizados com diâmetro w; esfera elipsoidal usa envelope conservador.
    const r=p.tipo==='sphere'?Math.max(w,d)/2:w/2;
    const hx=radial?r:(Math.abs(cos)*w+Math.abs(sin)*d)/2,hz=radial?r:(Math.abs(sin)*w+Math.abs(cos)*d)/2;
    return {id:p.id,x0:p.x*escala-hx,x1:p.x*escala+hx,z0:p.z*escala-hz,z1:p.z*escala+hz,y0:p.y*escala,y1:(p.y+p.h)*escala,tipo:p.tipo,cx:p.x*escala,cz:p.z*escala,r,hw:w/2,hd:d/2,cos,sin};
  });
}
// o bichinho (círculo de raio `raio`, corpo de `corpo` de altura, pés em `chaoY`) bate em alguma peça? Degraus baixos (até `degrau`) e tetos altos não bloqueiam.
// Índice estático: recriar o array (ou invalidar) quando geometria mudar.
const indices=new WeakMap(), CELULA=160, MAX_CELULAS=256;
export function invalidarIndice(caixas){indices.delete(caixas);}
function indice(caixas){
 let v=indices.get(caixas);if(v)return v;
 const celulas=new Map(),globais=[];
 for(const c of caixas){
  const a=Math.floor(c.x0/CELULA),b=Math.floor(c.x1/CELULA),d=Math.floor(c.z0/CELULA),e=Math.floor(c.z1/CELULA);
  if(![a,b,d,e].every(Number.isSafeInteger)||(b-a+1)*(e-d+1)>MAX_CELULAS){globais.push(c);continue;}
  for(let i=a;i<=b;i++)for(let j=d;j<=e;j++){const k=i+','+j;let l=celulas.get(k);if(!l)celulas.set(k,l=[]);l.push(c);}
 }
 v={celulas,globais};indices.set(caixas,v);return v;
}
export function candidatosColisao(caixas,x,z,raio=26){
 if(![x,z,raio].every(Number.isFinite)||raio<0)return caixas;
 const a=Math.floor((x-raio)/CELULA),b=Math.floor((x+raio)/CELULA),d=Math.floor((z-raio)/CELULA),e=Math.floor((z+raio)/CELULA);
 if(![a,b,d,e].every(Number.isSafeInteger)||(b-a+1)*(e-d+1)>MAX_CELULAS)return caixas;
 const v=indice(caixas),s=new Set(v.globais);
 for(let i=a;i<=b;i++)for(let j=d;j<=e;j++)for(const c of v.celulas.get(i+','+j)||[])s.add(c);
 return [...s];
}
export function bloqueiaBruto(caixas,x,z,chaoY,{raio=26,corpo=85,degrau=24}={}){
 if(![x,z,chaoY,raio,corpo,degrau].every(Number.isFinite)||raio<0||corpo<=0||degrau<0||degrau>=corpo)return true;
 const base=chaoY+degrau,topo=chaoY+corpo;
 for(const c of caixas){
  if(c.y1<=base||c.y0>=topo)continue;
  const dx=x-c.cx,dz=z-c.cz;
  if(['cylinder','hexprism','sphere','cone'].includes(c.tipo)){if(dx*dx+dz*dz<(c.r+raio)**2)return true;continue;}
  if(Number.isFinite(c.hw)&&Number.isFinite(c.hd)){
   const u=dx*c.cos-dz*c.sin,v=dx*c.sin+dz*c.cos;
   if(Math.max(0,Math.abs(u)-c.hw)**2+Math.max(0,Math.abs(v)-c.hd)**2<raio**2)return true;
  }else{
   const nx=Math.max(c.x0,Math.min(x,c.x1)),nz=Math.max(c.z0,Math.min(z,c.z1));
   if((x-nx)**2+(z-nz)**2<raio**2)return true;
  }
 }
 return false;
}
export function bloqueia(caixas,x,z,chaoY,op={}){
 return bloqueiaBruto(candidatosColisao(caixas,x,z,op.raio??26),x,z,chaoY,op);
}
// um ponto livre perto de (x,z) (procura em espiral); null se não achar
export function pontoLivre(caixas, x, z, chaoY, aleatorio = Math.random, opc = {}) {
  for (let r = 0; r <= 600; r += 30) for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + aleatorio() * 0.3, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if ((!opc.aceita||opc.aceita(px,pz))&&!bloqueia(caixas, px, pz, chaoY, opc)) return { x: px, z: pz }; }
  return null;
}
export function alvoNoMundo(mundo, caixas, chaoY, aleatorio = Math.random, opc = {}) {
  const m = mundo.area * ESCALA / 2 - 40; for (let i = 0; i < 20; i++) { const x = (aleatorio() * 2 - 1) * m, z = (aleatorio() * 2 - 1) * m; if (!bloqueia(caixas, x, z, chaoY, opc)) return { x, z }; } return null;
}
