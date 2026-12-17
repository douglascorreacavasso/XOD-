// Física de solo experimental V6. Unidades da cena. Sem queda livre, voo ou empilhamento arbitrário.
import { fracaoRampa, inclinacaoRampa } from './rampa_v6.js';
export const LAB='M-FISICA-V6';
export const ESCALA=40;
export const PERFIS=Object.freeze({pernas:{subida:24,descida:24,inclinacao:.8},rodas:{subida:8,descida:8,inclinacao:.35},esteira:{subida:18,descida:18,inclinacao:.55}});
export function perfil(loco){return PERFIS[loco]||null;}
export function mundoLaboratorio(){
 const objects=[],add=(id,type,x,z,w,h,d,y,color,walkable)=>objects.push({id,name:id,type,x,z,w,h,d,y,color,rot:0,walkable});
 add('piso','box',0,0,24,.2,20,-.2,'#526c72',true);
 add('rampa','ramp',0,0,4,1.2,4,0,'#829ec4',true);
 add('patamar','box',4,0,4,1.2,4,0,'#5b8eab',true);
 add('degrau','box',7,0,2,1.5,4,0,'#cb9f69',true);
 add('barreira','box',-5,3,2,2,1,0,'#b97160',false);
 return {id:LAB,name:'Laboratório de física vertical V6',area:24,objects,portal:{spawn:{x:-5,y:0,z:0}},worldRules:{entryCoins:0},catalogMeta:{objective:'Subir rampa, testar degrau conforme locomoção, retornar pelo mesmo caminho.'}};
}
function local(p,x,z){
 const a=(p.rot||0)*Math.PI/180,dx=x-p.x*ESCALA,dz=z-p.z*ESCALA;
 return {u:dx*Math.cos(a)-dz*Math.sin(a),v:dx*Math.sin(a)+dz*Math.cos(a)};
}
function topo(p,x,z){
 const {u,v}=local(p,x,z),hw=p.w*ESCALA/2,hd=p.d*ESCALA/2;
 if(Math.abs(u)>hw+1e-6||Math.abs(v)>hd+1e-6)return null;
 const h=p.tipo==='ramp'?p.y+p.h*fracaoRampa(p,u/ESCALA,v/ESCALA):p.y+p.h;
 return h*ESCALA;
}
function cruza(p,x,z,raio){
 const {u,v}=local(p,x,z);
 return Math.hypot(Math.max(0,Math.abs(u)-p.w*ESCALA/2),Math.max(0,Math.abs(v)-p.d*ESCALA/2))<raio;
}
export function suporte(pecas,x,z,anterior,p){
 if(!p||![x,z,anterior].every(Number.isFinite))return null;
 const candidatos=pecas.filter(q=>q.origem?.walkable===true&&['box','slab','ramp'].includes(q.tipo)).map(q=>({p:q,y:topo(q,x,z)})).filter(q=>q.y!==null&&q.y-anterior<=p.subida+1e-6&&anterior-q.y<=p.descida+1e-6&&(q.p.tipo!=='ramp'||inclinacaoRampa(q.p)<=p.inclinacao)).sort((a,b)=>b.y-a.y);
 return candidatos[0]||null;
}
export function passoSolo(pecas,estado,destino,p,{raio=26,altura=85,limite=440}={}){
 if(!p||![estado?.x,estado?.z,estado?.y,destino?.x,destino?.z,raio,altura,limite].every(Number.isFinite)||raio<=0||altura<=0||limite<=0)return {ok:false,motivo:'INVALIDO',estado};
 const d=Math.hypot(destino.x-estado.x,destino.z-estado.z),n=Math.max(1,Math.ceil(d/2));if(n>1000)return {ok:false,motivo:'PASSO_GRANDE',estado};
 let s={...estado};
 for(let i=1;i<=n;i++){
  const x=estado.x+(destino.x-estado.x)*i/n,z=estado.z+(destino.z-estado.z)*i/n;
  if(Math.abs(x)+raio>limite||Math.abs(z)+raio>limite)return {ok:false,motivo:'LIMITE',estado:s};
  const q=suporte(pecas,x,z,s.y,p);if(!q)return {ok:false,motivo:'SEM_APOIO',estado:s};
  const y=q.y;
  for(const o of pecas){
   if(o===q.p||o.origem?.rule?.solid===false||!cruza(o,x,z,raio))continue;
   const base=o.y*ESCALA,t=(o.y+o.h)*ESCALA;
   // Rampa vizinha: avaliar altura local no ponto mais próximo, não o máximo da caixa.
   const l=local(o,x,z),rampa=o.tipo==='ramp',top=rampa?(o.y+o.h*fracaoRampa(o,l.u/ESCALA,l.v/ESCALA))*ESCALA:t;
   const degrauAlcancavel=o.origem?.walkable===true&&top-y<=p.subida+1e-6&&(!rampa||inclinacaoRampa(o)<=p.inclinacao);
   if(base<y+altura&&top>y+1e-6&&!degrauAlcancavel)return {ok:false,motivo:'OBSTACULO',estado:s};
  }
  s={x,z,y,apoio:q.p.id};
 }
 return {ok:true,estado:s};
}
