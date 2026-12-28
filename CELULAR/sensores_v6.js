// Sensor virtual de apoio: geometria e metadados, não medição de atrito real.
import { fracaoRampa, inclinacaoRampa } from './rampa_v6.js';
const nomes=[[/gelo|escorregadio/,'gelo'],[/areia/,'areia'],[/lama/,'lama'],[/neve/,'neve'],[/cascalho/,'cascalho'],[/pedra/,'pedra'],[/poça|agua|água/,'agua_rasa'],[/ponte/,'ponte'],[/degrau|escad/,'degraus']];
const bases={grass:'grama',sand:'areia',ice:'gelo',snow:'neve',mud:'lama',stone:'pedra',dirt:'terra'};
export function detectarApoio(pecas,x,z,y,base,escala=40){
 if(![x,z,y,escala].every(Number.isFinite)||escala<=0)return null;
 let melhor=null;
 for(const p of pecas){
  if(!['box','slab','ramp'].includes(p.tipo)||p.origem?.rule?.solid===false)continue;
  const a=(p.rot||0)*Math.PI/180,dx=x/escala-p.x,dz=z/escala-p.z,u=dx*Math.cos(a)-dz*Math.sin(a),v=dx*Math.sin(a)+dz*Math.cos(a);
  if(Math.abs(u)>p.w/2+1e-8||Math.abs(v)>p.d/2+1e-8)continue;
  const topo=(p.y+p.h*(p.tipo==='ramp'?fracaoRampa(p,u,v):1))*escala;
  // Tolera película de piso fina, mas não confunde um teto ou plataforma elevada com apoio.
  if(Math.abs(topo-y)>3.5||melhor&&topo<=melhor.topo)continue;
  const o=p.origem||{},nome=String(o.name||p.nome||'').toLowerCase();
  const terreno=p.tipo==='ramp'?'rampa':nomes.find(([r])=>r.test(nome))?.[1]||(o.terrainBase?bases[base]:null)||null;
  const fr=Number.isFinite(o.friction)&&o.friction>=0&&o.friction<=2?o.friction:null;
  melhor={id:p.id,topo,terreno,friction:fr,inclinacao:p.tipo==='ramp'?Math.atan(inclinacaoRampa(p))*180/Math.PI:0};
 }
 return melhor;
}
export function estadoSensores(s){
 const apoio={};for(const [k,v] of Object.entries(s?.apoio||{}).slice(0,100)){
  if(!/^[a-z_]{1,32}$/.test(k)||!v)continue;
  const num=x=>Number.isFinite(x)&&x>=0?Math.min(x,1e12):0;
  apoio[k]={distancia:num(v.distancia),segundos:num(v.segundos),friccaoSoma:num(v.friccaoSoma),friccaoSegundos:num(v.friccaoSegundos)};
 }
 return {apoio};
}
export function registrarTrecho(m,terreno,dt,dist,sensor){
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(dist)||dist<=0)return;
 const key=terreno+'|'+(sensor?.terreno||'sem_classificacao'),q=m.get(key)||{terreno,observado:sensor?.terreno||null,dt:0,dist:0,incl:0,fr:0,frDt:0};
 q.dt+=dt;q.dist+=dist;q.incl+=(sensor?.inclinacao||0)*dt;
 if(Number.isFinite(sensor?.friction)){q.fr+=sensor.friction*dt;q.frDt+=dt;}
 m.set(key,q);
}
export function guardarObservacao(X,q){
 if(!q.observado)return;
 X.sensoresV6=estadoSensores(X.sensoresV6);
 const v=X.sensoresV6.apoio[q.observado]||{distancia:0,segundos:0,friccaoSoma:0,friccaoSegundos:0};
 v.distancia+=q.dist;v.segundos+=q.dt;v.friccaoSoma+=q.fr;v.friccaoSegundos+=q.frDt;X.sensoresV6.apoio[q.observado]=v;
}
