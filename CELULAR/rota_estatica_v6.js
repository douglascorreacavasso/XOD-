// Roteamento estático em altura fixa; sem promessa de superar desníveis ou obstáculos móveis.
import { bloqueia } from './studio_dados.js';
export function segmentoLivre(caixas,a,b,y,limite,raio=31){
 if(![a?.x,a?.z,b?.x,b?.z,y,limite,raio].every(Number.isFinite)||limite<0||raio<=0)return false;
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/6));if(n>20000)return false;
 for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(Math.abs(x)>limite||Math.abs(z)>limite||bloqueia(caixas,x,z,y,{raio}))return false;}
 return true;
}
export function rotaEstatica(caixas,inicio,fim,y,limite,{passo=32,maxNos=20000,raio=31}={}){
 const livre=(a,b)=>segmentoLivre(caixas,a,b,y,limite,raio);
 if(!livre(inicio,inicio)||!livre(fim,fim))return null;
 if(livre(inicio,fim))return [fim];
 if(!Number.isFinite(passo)||passo<12||!Number.isInteger(maxNos)||maxNos<1)return null;
 // Grade centrada no início: reduz erro de ligação e não arredonda pontos finais.
 const n=Math.ceil(2*limite/passo)+1;if(n*n>250000)return null;
 const pt=(i,j)=>({x:inicio.x+i*passo,z:inicio.z+j*passo}),key=(i,j)=>i+','+j;
 const fila=[{i:0,j:0,p:inicio,ant:-1}],vistos=new Set(['0,0']);
 let achado=-1;
 for(let k=0;k<fila.length&&k<maxNos;k++){
  const v=fila[k];if(Math.hypot(v.p.x-fim.x,v.p.z-fim.z)<=passo*1.5&&livre(v.p,fim)){achado=k;break;}
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   if(fila.length>=maxNos)break;
   const i=v.i+di,j=v.j+dj,id=key(i,j);if(vistos.has(id))continue;const p=pt(i,j);
   if(Math.abs(p.x)>limite||Math.abs(p.z)>limite||!livre(v.p,p))continue;
   vistos.add(id);fila.push({i,j,p,ant:k});
  }
 }
 if(achado<0)return null;
 const pontos=[fim];for(let k=achado;k>=0;k=fila[k].ant)pontos.push(fila[k].p);pontos.reverse();
 const rota=[];let i=0;while(i<pontos.length-1){let j=pontos.length-1;while(j>i+1&&!livre(pontos[i],pontos[j]))j--;rota.push(pontos[j]);i=j;}
 return rota;
}
