// Sensor horizontal de oito direções. Interseção independente do roteador, sobre envelopes OBB.
const E=1e-9;
const DIRECOES=Object.freeze(['N','NE','L','SE','S','SO','O','NO']);
const idOk=k=>typeof k==='string'&&k.length>0&&k.length<=60&&!['__proto__','constructor','prototype'].includes(k);
const fin=Number.isFinite;
const arred=v=>Math.round(v*1000)/1000;
export function raioPeca(p,o,d,alcance){
 if(![p?.x,p?.y,p?.z,p?.w,p?.h,p?.d,p?.rot??0,o?.x,o?.y,o?.z,d?.x,d?.z,alcance].every(fin)||p.w<=0||p.h<=0||p.d<=0||alcance<=0||o.y<p.y-E||o.y>p.y+p.h+E)return null;
 const len=Math.hypot(d.x,d.z);if(len<E)return null;
 const a=(p.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=o.x-p.x,z=o.z-p.z;
 const u=x*c-z*s,v=x*s+z*c,du=(d.x*c-d.z*s)/len,dv=(d.x*s+d.z*c)/len;
 // Cilindros/cones/esferas: envelope conservador coerente com o colisor do jogo.
 const radial=['cylinder','hexprism','sphere','cone'].includes(p.tipo),w=radial?(p.tipo==='sphere'?Math.max(p.w,p.d):p.w):p.w,depth=radial?w:p.d;
 let min=0,max=alcance;for(const [q,b,h] of [[u,du,w/2],[v,dv,depth/2]]){
  if(Math.abs(b)<E){if(Math.abs(q)>h+E)return null;continue;}
  let t1=(-h-q)/b,t2=(h-q)/b;if(t1>t2)[t1,t2]=[t2,t1];min=Math.max(min,t1);max=Math.min(max,t2);if(max<min-E)return null;
 }
 return min<=alcance+E?Math.max(0,min):null;
}
export function observar(m,pos,{alcance=3,altura=1.05,ocultas=new Set()}={}){
 if(!idOk(m?.id)||!Array.isArray(m.pecas)||![pos?.x,pos?.z,pos?.y,alcance,altura].every(fin)||alcance<=0||alcance>10||altura<0||altura>5)return null;
 const o={x:pos.x,y:pos.y+altura,z:pos.z},raios=[];
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,d={x:Math.sin(a),z:-Math.cos(a)};let hit=null,best=alcance+E;
  for(const p of m.pecas){if(!idOk(p.id)||ocultas.has(p.id))continue;const t=raioPeca(p,o,d,alcance);
   if(t===null||t>best+E||hit&&Math.abs(t-best)<=E&&p.id>=hit.id)continue;
   best=t;hit={id:p.id,tipo:String(p.origem?.rule?.action||p.tipo||'objeto').slice(0,32),distancia:arred(t)};
  }
  raios.push({direcao:DIRECOES[i],hit});
 }
 return {mundo:m.id,origem:{x:arred(o.x),y:arred(o.y),z:arred(o.z)},alcance,raios};
}
export function estadoProximidade(s){
 const leituras=[];
 for(const q of (Array.isArray(s?.leituras)?s.leituras:[]).slice(-64)){
  if(!idOk(q?.mundo)||![q.origem?.x,q.origem?.y,q.origem?.z,q.alcance].every(fin)||q.alcance<=0||q.alcance>10||!Array.isArray(q.raios)||q.raios.length!==8)continue;
  const raios=[];let ok=true;
  for(let i=0;i<8;i++){const r=q.raios[i],h=r?.hit;if(r?.direcao!==DIRECOES[i]||h!==null&&(!idOk(h?.id)||typeof h.tipo!=='string'||!fin(h.distancia)||h.distancia<0||h.distancia>q.alcance+0.001)){ok=false;break;}raios.push({direcao:r.direcao,hit:h?{id:h.id,tipo:h.tipo.slice(0,32),distancia:h.distancia}:null});}
  if(ok)leituras.push({mundo:q.mundo,origem:{x:q.origem.x,y:q.origem.y,z:q.origem.z},alcance:q.alcance,raios});
 }
 return {leituras};
}
export function guardar(X,q){
 const valid=estadoProximidade({leituras:[q]}).leituras[0];if(!valid)return false;
 const s=estadoProximidade(X.proximidadeV6),last=s.leituras.at(-1);if(last&&JSON.stringify(last)===JSON.stringify(valid))return false;
 s.leituras.push(valid);s.leituras=s.leituras.slice(-64);X.proximidadeV6=s;return true;
}
