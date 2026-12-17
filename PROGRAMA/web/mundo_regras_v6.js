// Escopo: disponibilidade minLevel e moedas por contato, uma vez.
const idOk=k=>typeof k==='string'&&k.length>0&&k.length<=60&&!['__proto__','constructor','prototype'].includes(k);
export function estadoMundos(s){
 const mundos=Object.create(null);
 for(const [id,v] of Object.entries(s?.mundos||{}).slice(0,1000)){
  if(!idOk(id)||!v||typeof v!=='object')continue;
  mundos[id]={nivelConfirmado:Number.isFinite(v.nivelConfirmado)?Math.max(0,Math.min(100,Math.floor(v.nivelConfirmado))):0,coletados:[...new Set(Array.isArray(v.coletados)?v.coletados.filter(idOk):[])].slice(0,5000)};
 }
 const livros=Object.create(null);for(const [id,v] of Object.entries(s?.livros||{}).slice(0,1000)){if(!/^LIVRO-[0-9]{3,6}$/.test(id)||!idOk(v?.mundo)||!idOk(v?.peca))continue;livros[id]={mundo:v.mundo,peca:v.peca};}
 return {mundos,livros};
}
export function disponivel(p,nivel){
 const a=p.origem?.availability;
 if(a==null)return true;
 if(typeof a!=='object'||Array.isArray(a)||Object.keys(a).some(k=>k!=='minLevel'))return false;
 return a.minLevel===undefined||(Number.isFinite(a.minLevel)&&a.minLevel>=0&&nivel>=a.minLevel);
}
export function recompensaMoedas(p){
 const r=p.origem?.rule,e=p.origem?.economy,n=r?.rewardCoins;
 return idOk(p.id)&&r?.action==='collect'&&r?.trigger==='touch'&&r?.solid===false&&e?.once===true&&Number.isSafeInteger(n)&&n>0&&n<=100000&&e.coins===n?n:0;
}
export function livroDaPeca(p){const r=p.origem?.rule,k=p.origem?.knowledge;return idOk(p.id)&&r?.action==='collect'&&r.solid===false&&k?.requiresReading===true&&typeof k.bookId==='string'&&/^LIVRO-[0-9]{3,6}$/.test(k.bookId)&&!recompensaMoedas(p)?k.bookId:null;}
export function prepararMundo(m,nivel,estado){
 const atual=Number.isFinite(nivel)?Math.max(0,Math.min(100,Math.floor(nivel))):0,memoria=estadoMundos(estado).mundos[m.id];const nivelEfetivo=Math.max(atual,memoria?.nivelConfirmado||0);
 const pagos=new Set(memoria?.coletados||[]),freq=new Map();
 for(const p of m.pecas)freq.set(p.id,(freq.get(p.id)||0)+1);
 const pecas=m.pecas.filter(p=>disponivel(p,nivelEfetivo)&&!(recompensaMoedas(p)&&freq.get(p.id)===1&&pagos.has(p.id))&&!(livroDaPeca(p)&&freq.get(p.id)===1&&Object.hasOwn(estado?.livros||{},livroDaPeca(p))));
 return {...m,nivelEfetivo,pecas,coletas:pecas.filter(p=>freq.get(p.id)===1&&recompensaMoedas(p)),livros:pecas.filter(p=>freq.get(p.id)===1&&livroDaPeca(p)),pendentes:[],livrosPendentes:[]};
}
export function tocou(p,x,z,chaoY,{escala=40,raio=26,altura=85}={}){
 if(![x,z,chaoY,escala,raio,altura].every(Number.isFinite)||escala<=0||raio<0||altura<=0)return false;
 if(p.y*escala>=chaoY+altura||(p.y+p.h)*escala<=chaoY)return false;
 const ang=(p.rot||0)*Math.PI/180,dx=x-p.x*escala,dz=z-p.z*escala;
 const a=dx*Math.cos(ang)-dz*Math.sin(ang),b=dx*Math.sin(ang)+dz*Math.cos(ang);
 return Math.hypot(Math.max(0,Math.abs(a)-p.w*escala/2),Math.max(0,Math.abs(b)-p.d*escala/2))<=raio;
}
export function recolher(m,p,x,z,chaoY){
 if(!m.coletas.includes(p)||m.pendentes.some(q=>q.id===p.id)||!tocou(p,x,z,chaoY))return false;
 const moedas=recompensaMoedas(p);if(!moedas)return false;m.pendentes.push({id:p.id,moedas});return true;
}
export function recolherLivro(m,p,x,z,chaoY){
 const id=livroDaPeca(p);if(!id||!m.livros?.includes(p)||!Array.isArray(m.livrosPendentes)||m.livrosPendentes.some(q=>q.id===id)||!tocou(p,x,z,chaoY))return false;
 m.livrosPendentes.push({id,peca:p.id});return true;
}
export function consolidar(X,m){
 if(!idOk(m.id)||!Array.isArray(m.pendentes)||!Number.isSafeInteger(X.economia?.moedas)||X.economia.moedas<0)return {ok:false,moedas:0};
 const s=estadoMundos(X.mundosV6),w=s.mundos[m.id]||{coletados:[]},ids=new Set(w.coletados),porId=new Map((m.coletas||[]).map(p=>[p.id,p]));
 let moedas=0;for(const q of m.pendentes){if(ids.has(q.id)||!porId.has(q.id)||recompensaMoedas(porId.get(q.id))!==q.moedas)continue;ids.add(q.id);moedas+=q.moedas;}
 const livros=[],porLivro=new Map((m.livros||[]).map(p=>[p.id,p]));for(const q of m.livrosPendentes||[]){if(Object.hasOwn(s.livros,q.id)||!porLivro.has(q.peca)||livroDaPeca(porLivro.get(q.peca))!==q.id)continue;s.livros[q.id]={mundo:m.id,peca:q.peca};livros.push(q.id);}
 if(ids.size>5000||!Number.isSafeInteger(X.economia.moedas+moedas)||Object.keys(s.livros).length>1000||(!Object.hasOwn(s.mundos,m.id)&&Object.keys(s.mundos).length>=1000))return {ok:false,moedas:0};
 w.coletados=[...ids];w.nivelConfirmado=Math.max(w.nivelConfirmado||0,Number.isFinite(m.nivelEfetivo)?Math.max(0,Math.min(100,Math.floor(m.nivelEfetivo))):0);s.mundos[m.id]=w;X.mundosV6=s;X.economia.moedas+=moedas;m.pendentes=[];m.livrosPendentes=[];return {ok:true,moedas,livros};
}
