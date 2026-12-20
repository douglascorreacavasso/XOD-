// Vale dos Degraus: autorização por identidade e geometria conferida.
// Rampa do jogo sobe em +X local, conforme adjacência dos patamares neste circuito.
// O runtime original do Studio usa -Z local; não generalizar a autorização.
import { passoSolo, perfil } from './fisica_vertical_v6.js';
const ASSINATURAS=Object.freeze({"t00_1":["slab",0,0,0,56,0.3,56,0],"t00_18":["box",-2.95,0.3,-21,0.9,0.255,3,0],"t00_19":["box",-3.85,0.3,-21,0.9,0.51,3,0],"t00_20":["box",-4.75,0.3,-21,0.9,0.765,3,0],"t00_21":["box",-5.65,0.3,-21,0.9,1.02,3,0],"t00_22":["box",-6.55,0.3,-21,0.9,1.275,3,0],"t00_23":["box",-7.45,0.3,-21,0.9,1.53,3,0],"t00_24":["box",-8.6,0.3,-21,1.4,1.53,3,0],"t00_33":["ramp",23.7,0.3,-21,3.6,1.02,3,180],"t00_34":["box",20.9,0.3,-21,2,1.02,3,0],"t00_35":["ramp",18.7,0.3,-21,2.4,1.02,3,0],"t00_44":["ramp",-9.7,0.3,-7,3.6,1.02,3,0],"t00_45":["box",-6.9,0.3,-7,2,1.02,3,0],"t00_46":["ramp",-4.7,0.3,-7,2.4,1.02,3,180],"t00_68":["slab",-24.6,0.3,7,2.3,0.06,7,0],"t00_69":["slab",-22.25,0.3,7,2.3,0.06,7,0],"t00_70":["slab",-19.9,0.3,7,2.3,0.06,7,0],"t00_71":["slab",-17.55,0.3,7,2.3,0.06,7,0],"t00_83":["slab",-8.2,0.3,6,1.2,0.05,1.2,0],"t00_169":["slab",0,0.3,-22,1.4,0.04,3.6,0],"t00_170":["slab",0,0.3,-18,1.4,0.04,3.6,0],"t00_171":["slab",0,0.3,-10,1.4,0.04,3.6,0],"t00_172":["slab",0,0.3,-6,1.4,0.04,3.6,0],"t00_173":["slab",0,0.3,6,1.4,0.04,3.6,0],"t00_174":["slab",0,0.3,10,1.4,0.04,3.6,0],"t00_175":["slab",0,0.3,18,1.4,0.04,3.6,0],"t00_176":["slab",0,0.3,22,1.4,0.04,3.6,0],"t00_177":["slab",0,0.3,26,1.4,0.04,3.6,0],"t00_178":["slab",-22,0.3,0,3.6,0.04,1.4,0],"t00_179":["slab",-18,0.3,0,3.6,0.04,1.4,0],"t00_180":["slab",-10,0.3,0,3.6,0.04,1.4,0],"t00_181":["slab",-6,0.3,0,3.6,0.04,1.4,0],"t00_182":["slab",6,0.3,0,3.6,0.04,1.4,0],"t00_183":["slab",10,0.3,0,3.6,0.04,1.4,0],"t00_184":["slab",18,0.3,0,3.6,0.04,1.4,0],"t00_185":["slab",22,0.3,0,3.6,0.04,1.4,0]});
export function prepararVertical(m,nivel,loco){
 if(m.id!=='t00'||!Number.isFinite(nivel)||nivel<9||!perfil(loco))return null;
 const porId=new Map(m.pecas.map(p=>[p.id,p]));if(porId.size!==m.pecas.length)return null;
 for(const [id,a] of Object.entries(ASSINATURAS)){const p=porId.get(id);if(!p||JSON.stringify([p.tipo,p.x,p.y,p.z,p.w,p.h,p.d,p.rot||0])!==JSON.stringify(a)||p.origem?.rule?.solid===false)return null;}
 const pecas=m.pecas.map(p=>({...p,origem:{...p.origem,walkable:Object.hasOwn(ASSINATURAS,p.id)}}));
 return {pecas,perfil:perfil(loco),limite:m.area*20,trilha:[],saturada:false};
}
export function mover(v,s,d){return passoSolo(v.pecas,s,d,v.perfil,{limite:v.limite});}
export function iniciarTrilha(v,s){v.trilha=[{...s}];v.saturada=false;}
export function registrarTrilha(v,s){
 if(v.saturada)return;const t=v.trilha,p=t.at(-1);if(!p){iniciarTrilha(v,s);return;}
 if(Math.hypot(p.x-s.x,p.z-s.z)<12&&Math.abs(p.y-s.y)<3)return;
 if(t.length>=4096){v.saturada=true;return;}t.push({...s});
}
export function retornoVertical(v,s){
 const fim=v.trilha[0];if(!fim)return null;
 const direto=mover(v,s,fim);if(direto.ok&&Math.abs(direto.estado.y-fim.y)<1e-5)return [fim];
 if(v.saturada)return null;
 const rota=[];let a=s;for(const b of [...v.trilha].reverse()){if(Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)<1e-6)continue;const r=mover(v,a,b);if(!r.ok||Math.abs(r.estado.y-b.y)>1e-5)return null;rota.push(b);a=b;}return rota;
}
