// Realismo funcional independente das opções gráficas. Limiares V6 propostos.
export const LIMIARES=Object.freeze([0,1,9,31,63]);
export function camadaNivel(n){n=Number.isFinite(n)?Math.max(0,n):0;let k=0;for(let i=1;i<LIMIARES.length;i++)if(n>=LIMIARES[i])k=i;return k}
const fin=Number.isFinite, lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const idOk=k=>typeof k==='string'&&k.length>0&&k.length<=100&&!['__proto__','prototype','constructor'].includes(k);
export function normalizarAmbiente(s){
 const o=s&&typeof s==='object'?s:{}, objetos=Object.create(null);
 for(const [id,v] of Object.entries(o.objetos||{}).slice(0,300)){
  if(!idOk(id)||!v||![v.x,v.y,v.z].every(fin))continue;
  objetos[id]={x:lim(v.x,-5000,5000),y:lim(v.y,-1000,5000),z:lim(v.z,-5000,5000),vida:fin(v.vida)?lim(v.vida,0,100):100,quebrado:!!v.quebrado};
 }
 return {camada:fin(o.camada)?lim(Math.floor(o.camada),0,4):0,ativos:[...new Set(Array.isArray(o.ativos)?o.ativos.filter(idOk):[])].slice(0,300),objetos};
}
export function atualizarCamada(s,n){if(n>0)s.camada=Math.max(s.camada,camadaNivel(n));return n>0?s.camada:0}
const valido=o=>o&&idOk(o.id)&&[o.x,o.z,o.r].every(fin)&&o.r>=0;
const colide=(p,o,r=0)=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+r-1e-6;
// Grade conservadora 2D: segmentos também são amostrados. Não é prova de física 3D.
export function rotaLivre(inicio,fim,obstaculos,limites,{raio=34,passo=20}={}){
 if(![inicio?.x,inicio?.z,fim?.x,fim?.z,raio,passo].every(fin)||passo<5||raio<0||!obstaculos.every(valido))return false;
 const {xmin,xmax,zmin,zmax}=limites;
 if(![xmin,xmax,zmin,zmax].every(fin)||xmax<xmin||zmax<zmin)return false;
 const dentro=p=>p.x>=xmin&&p.x<=xmax&&p.z>=zmin&&p.z<=zmax;
 const livre=p=>dentro(p)&&!obstaculos.some(o=>colide(p,o,raio));
 if(!livre(inicio)||!livre(fim))return false;
 const segmento=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/5));for(let i=0;i<=n;i++){const t=i/n;if(!livre({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false}return true};
 if(segmento(inicio,fim))return true;
 const nx=Math.floor((xmax-xmin)/passo)+1,nz=Math.floor((zmax-zmin)/passo)+1;if(nx*nz>10000)return false;
 const pt=(i,j)=>({x:xmin+i*passo,z:zmin+j*passo}), fila=[], vistos=new Set();
 const add=(i,j)=>{const k=i+nx*j;if(i<0||j<0||i>=nx||j>=nz||vistos.has(k)||!livre(pt(i,j)))return;vistos.add(k);fila.push([i,j])};
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const p=pt(i,j);if(Math.hypot(p.x-inicio.x,p.z-inicio.z)<=passo*1.5&&segmento(inicio,p))add(i,j)}
 for(let k=0;k<fila.length;k++){const [i,j]=fila[k],p=pt(i,j);if(Math.hypot(p.x-fim.x,p.z-fim.z)<=passo*1.5&&segmento(p,fim))return true;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<nx&&b<nz&&segmento(p,pt(a,b)))add(a,b)}}
 return false;
}
export function ativarMovel(s,candidato,existentes,contexto){
 if(!valido(candidato)||!Array.isArray(existentes)||!existentes.every(valido))return {ok:false,motivo:'INVALIDO'};
 if(s.ativos.includes(candidato.id))return {ok:true,existente:true};
 if(candidato.solido!==false){
  if(colide(contexto.pos,candidato,contexto.raio??34))return {ok:false,motivo:'PERSONAGEM'};
  if(existentes.some(o=>o.solido!==false&&colide(candidato,o,candidato.r)))return {ok:false,motivo:'OBJETO'};
  if(!rotaLivre(contexto.pos,contexto.saida,[...existentes,candidato].filter(o=>o.solido!==false),contexto.limites,{raio:contexto.raio??34}))return {ok:false,motivo:'ROTA'};
 }
 s.ativos.push(candidato.id);return {ok:true};
}

// Itens temporários têm ciclo de vida próprio, nunca entram no registro permanente.
export function transitorio(id){return typeof id==='string'&&/^(achado_|comida_colocada_)/.test(id);}
export function visibilidadeMovel(o,nivel,estado){
 if(o.quebrado)return false;
 if(transitorio(o.id))return nivel>=o.reqNivel;
 return nivel>=1&&(estado?estado.ativos.includes(o.id):nivel>=o.reqNivel);
}
export function limparTransitorios(s,idsValidos){
 const ids=new Set(idsValidos.filter(id=>!transitorio(id)));
 s.ativos=s.ativos.filter(id=>ids.has(id));
 for(const id of Object.keys(s.objetos))if(!ids.has(id))delete s.objetos[id];
 return s;
}
export function posicaoSalvaValida(s,original,limites){
 if(!s||![s.x,s.y,s.z].every(Number.isFinite))return false;
 // Aceitar âncora original de móveis junto à parede, mas não posições fora do quarto.
 return s.x>=Math.min(limites.xmin,original.x)&&s.x<=Math.max(limites.xmax,original.x)&&s.z>=Math.min(limites.zmin,original.z)&&s.z<=Math.max(limites.zmax,original.z)&&s.y>=Math.min(-30,original.y)&&s.y<=300;
}
