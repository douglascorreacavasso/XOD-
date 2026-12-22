// Laboratório opt-in: recomenda qual ensaio virtual executar, sem controlar Xodó.
const LIM=2, clip=(v,l,h)=>Math.max(l,Math.min(h,v)), sigmoid=v=>1/(1+Math.exp(-v));
const valid=(x,l,h)=>Number.isFinite(x)&&x>=l&&x<=h;
export function features(r){
 if(!r?.ok||!r.spawnLivre||!valid(r.area,1,200)||!valid(r.pecas,1,100_000)||!valid(r.alturaMaxima,-30,100)||!valid(r.andando?.fracao,0,1))return null;
 const zonas=r.objetosDeRegra;
 if(!zonas||!Number.isInteger(zonas.total)||!valid(zonas.total,1,100_000)||!Number.isInteger(zonas.alcancaveisAndando)||!valid(zonas.alcancaveisAndando,0,zonas.total))return null;
 // Dados disponíveis após o ensaio andando; não inclui resultado da simulação de pulo.
 return [1, 1-zonas.alcancaveisAndando/zonas.total,1-r.andando.fracao,clip(r.alturaMaxima/10,0,1),clip(r.pecas/(r.area*r.area),0,1)];
}
export function experiencia(r){
 const X=features(r),o=r.objetosDeRegra;
 if(!X||!/^t[0-9]{2}$/.test(r.id??'')||!Number.isInteger(o.alcancaveisComPulo)||!valid(o.alcancaveisComPulo,o.alcancaveisAndando,o.total))return null;
 return {mundo:r.id,contexto:X,resultado:Number(o.alcancaveisComPulo>o.alcancaveisAndando)};
}
export class LaboratorioPercursos {
 #pesos=[0,0,0,0,0];
 #episodios=new Map();
 #nos=new Map();
 constructor({optIn=false,taxa=.20}={}){
   if(!valid(taxa,.005,.5))throw new RangeError('Taxa aceita: 0,005 a 0,5');
   this.optIn=optIn===true;this.taxa=taxa;
 }
 get pesos(){return this.#pesos.slice()}
 probabilidade(x){
  if(!Array.isArray(x)||x.length!==5||!x.every(v=>valid(v,0,1)))throw new TypeError('Contexto inválido');
  if(!this.optIn)return null;
  if(x[1]===0)return 0; // Se todos já foram alcançados, pular não acrescenta nenhum.
  return sigmoid(this.#pesos.reduce((a,w,i)=>a+w*x[i],0));
 }
 recomendar(r){
  if(!this.optIn)return {acao:'inativo',probabilidade:null};
  const x=features(r);if(!x)return {acao:'revisar-relatorio',probabilidade:null};
  if(!x[1])return {acao:'dispensar-ensaio-pulo',probabilidade:0};
  if(!this.#episodios.size)return {acao:'validar-exato',probabilidade:null};
  const p=this.probabilidade(x);
  // O rótulo só ordena ensaios; jamais indica autorização de movimento virtual.
  return {acao:p>=.5?'priorizar-ensaio-pulo':'validar-exato',probabilidade:p};
 }
 observar(r){
  if(!this.optIn)return false;
  const e=experiencia(r);
  if(!e||this.#episodios.has(e.mundo)||this.#episodios.size>=120)return false;
  const p=this.probabilidade(e.contexto),er=e.resultado-p;
  this.#pesos=this.#pesos.map((w,i)=>clip(w+this.taxa*er*e.contexto[i],-LIM,LIM));
  this.#episodios.set(e.mundo,{...e,probabilidadeAntes:p});
  const bucket=e.contexto[1]===0?'andando-suficiente':e.contexto[1]<.15?'lacuna-pequena':'lacuna-maior';
  const n=this.#nos.get(bucket)??{treino:0,beneficioObservado:0};
  n.treino++;n.beneficioObservado+=e.resultado;this.#nos.set(bucket,n);
  return true;
 }
 exportar(){
  return {schema:'xodo-lab-percursos/1',optIn:this.optIn,limitePesos:LIM,pesos:this.pesos,
   episodios:[...this.#episodios.values()].map(e=>({...e,contexto:e.contexto.slice()})),
   grafo:[...this.#nos].map(([origem,n])=>({origem,destino:'avaliar-beneficio-do-pulo',...n}))};
 }
}
