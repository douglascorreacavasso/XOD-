// Memória observacional V6: amostras medidas pelo ambiente, sem consultar gabarito na decisão.
const idOk=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
const N=v=>Number.isSafeInteger(v)&&v>=0?Math.min(1000000,v):0;
export function estadoAprendizado(s){
 const observacoes=Object.create(null);
 for(const [id,q] of Object.entries(s?.observacoes||{}).slice(0,500)){
  if(!idOk(id)||!q)continue;
  const amostras=[0,1].map(i=>{const a=q.amostras?.[i],n=N(a?.n);return n&&Number.isFinite(a?.media)&&Number.isFinite(a?.m2)&&a.m2>=0?{n,media:a.media,m2:a.m2}:{n:0,media:0,m2:0};});
  observacoes[id]={amostras,acertos:N(q.acertos),erros:N(q.erros),ultima:[0,1].includes(q.ultima)?q.ultima:null};
 }
 return {auto:s?.auto===true,observacoes};
}
export function observar(X,id,acao,medida){
 if(!idOk(id)||![0,1].includes(acao)||!Number.isFinite(medida)||Math.abs(medida)>1e6)return false;
 const s=estadoAprendizado(X.aprendizadoV6),q=s.observacoes[id]||{amostras:[{n:0,media:0,m2:0},{n:0,media:0,m2:0}],acertos:0,erros:0,ultima:null};
 const a=q.amostras[acao];if(a.n>=1000000)return false;
 a.n++;const d=medida-a.media;a.media+=d/a.n;a.m2=Math.max(0,a.m2+d*(medida-a.media));s.observacoes[id]=q;X.aprendizadoV6=s;return true;
}
export function proximaAcao(s,id){
 const q=estadoAprendizado(s).observacoes[id];
 if(!q||!q.amostras[0].n)return {tipo:'experimento',acao:0};
 if(!q.amostras[1].n)return {tipo:'experimento',acao:1};
 const [a,b]=q.amostras;
 // Dois ensaios por condição; depois, repetir se variância/empate impedir uma inferência.
 if(Math.min(a.n,b.n)<2)return {tipo:'experimento',acao:a.n<=b.n?0:1};
 const d=a.media-b.media,incerteza=2*Math.sqrt(a.m2/(a.n-1)/a.n+b.m2/(b.n-1)/b.n);
 if(Math.abs(d)<=Math.max(1e-9,incerteza))return Math.min(a.n,b.n)<8?{tipo:'experimento',acao:a.n<=b.n?0:1}:{tipo:'incerto'};
 return {tipo:'hipotese',acao:d>0?0:1};
}
export function feedback(X,id,acao,acerto){
 const s=estadoAprendizado(X.aprendizadoV6),q=s.observacoes[id];if(!q||![0,1].includes(acao)||typeof acerto!=='boolean')return false;
 q.ultima=acao;if(acerto)q.acertos=Math.min(1000000,q.acertos+1);else{q.erros=Math.min(1000000,q.erros+1);q.amostras=[{n:0,media:0,m2:0},{n:0,media:0,m2:0}];}
 X.aprendizadoV6=s;return true;
}
