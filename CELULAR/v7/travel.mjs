// Event-sourced travel FSM. All coin movements and phase changes are committed in one save.
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const phases=['RESERVADO','ANDANDO','ATRAVESSANDO'];
const active=p=>phases.includes(p)||p==='NO_MUNDO'||p==='RETORNANDO';
function check(condition,message){if(!condition)throw Error(message)}
function money(x){check(integer(x),'Valor deve ser um inteiro não negativo');return x}
function plus(a,b){const c=a+b;check(integer(c),'Saldo inválido ou fora do limite');return c}
function route(x){check(typeof x==='string'&&x.length>0&&x.length<=160,'Destino inválido');return x}
export function newTravel(balance=150,seed=1){return {version:1,opening:money(balance),seed:money(seed),events:[]}}
function reduce(v,e){
  check(e&&integer(e.epoch)&&typeof e.kind==='string','Evento inválido');
  if(e.kind==='reserve'){
    check(!active(v.phase)&&e.epoch===v.epoch+1,'Reserva fora de sequência');
    const price=money(e.price);check(v.balance>=price,'Saldo insuficiente');
    check(e.delta===-price,'Débito divergente');
    return {...v,epoch:e.epoch,phase:'RESERVADO',destination:route(e.destination),price,balance:v.balance-price,loot:0};
  }
  check(e.epoch===v.epoch&&v.epoch>0,'Epoch inválido');
  let phase,delta=0,loot=v.loot;
  switch(e.kind){
    case 'walk':check(v.phase==='RESERVADO','Transição inválida');phase='ANDANDO';break;
    case 'cross':check(v.phase==='ANDANDO','Transição inválida');phase='ATRAVESSANDO';break;
    case 'arrive':check(v.phase==='ATRAVESSANDO','Transição inválida');phase='NO_MUNDO';break;
    case 'return':check(v.phase==='NO_MUNDO','Transição inválida');phase='RETORNANDO';loot=money(e.loot);break;
    case 'finish':check(v.phase==='RETORNANDO','Transição inválida');phase='CONSOLIDADO';delta=v.loot;loot=0;break;
    case 'cancel':check(phases.includes(v.phase),'Não há reserva pendente');phase='ESTORNADO';delta=v.price;loot=0;break;
    case 'death':check(['NO_MUNDO','RETORNANDO'].includes(v.phase),'Não está no mundo');phase='DERROTADO';delta=Math.floor(v.price/5)*2+Math.floor((v.price%5)*2/5);loot=0;break;
    default:throw Error('Evento desconhecido');
  }
  check(e.delta===delta,'Lançamento econômico divergente');
  return {...v,phase,loot,balance:plus(v.balance,delta)};
}
export function view(s){
  check(s?.version===1&&Array.isArray(s.events)&&integer(s.seed),'Estado de viagem inválido');
  let v={epoch:0,phase:'OCIOSO',destination:null,price:0,balance:money(s.opening),loot:0};
  for(const e of s.events)v=reduce(v,e);
  return v;
}
export function validateTravel(s){try{view(s);return true}catch{return false}}
export function dispatch(s,command){
  const v=view(s),k=command?.kind;
  if(k!=='reserve'&&command?.epoch!==v.epoch)return s; // asynchronous callback from older travel
  let e={kind:k,epoch:v.epoch,delta:0};
  if(k==='reserve'){
    // The caller supplies the epoch observed by its UI, preventing duplicate clicks.
    if(command.expectedEpoch!==v.epoch||active(v.phase))return s;
    e={...e,epoch:v.epoch+1,price:money(command.price),destination:route(command.destination),delta:-command.price};
  }else if(k==='cancel'){if(!phases.includes(v.phase))return s;e.delta=v.price}
  else if(k==='death'){if(!['NO_MUNDO','RETORNANDO'].includes(v.phase))return s;e.delta=Math.floor(v.price/5)*2+Math.floor((v.price%5)*2/5)}
  else if(k==='return'){if(v.phase!=='NO_MUNDO')return s;e.loot=money(command.loot)}
  else if(k==='finish'){if(v.phase!=='RETORNANDO')return s;e.delta=v.loot}
  else if(k==='walk'){if(v.phase!=='RESERVADO')return s}
  else if(k==='cross'){if(v.phase!=='ANDANDO')return s}
  else if(k==='arrive'){if(v.phase!=='ATRAVESSANDO')return s}
  else throw Error('Comando desconhecido');
  reduce(v,e);return {...s,events:[...s.events,e]};
}
export function reconcile(s){const v=view(s);return phases.includes(v.phase)?dispatch(s,{kind:'cancel',epoch:v.epoch}):s}
export function ledger(s){
  const v=view(s),entries=s.events.filter(e=>e.delta!==0||['reserve','arrive','cancel','finish','death'].includes(e.kind)).map(e=>({...e,id:e.epoch+':'+e.kind}));
  check(s.opening+entries.reduce((a,e)=>a+e.delta,0)===v.balance,'Saldo fora do ledger');
  return {opening:s.opening,balance:v.balance,entries};
}
// Ensures one affordable option without offering debt; caller supplies real prices.
export function affordableOptions(options,balance,count=3,random=Math.random){
  money(balance);check(Number.isSafeInteger(count)&&count>0,'Quantidade inválida');
  const pool=options.map(o=>{route(o.id);money(o.price);return o});
  check(new Set(pool.map(o=>o.id)).size===pool.length,'Destinos duplicados');
  for(let i=pool.length-1;i>0;i--){const r=random();check(r>=0&&r<1,'Semente inválida');const j=Math.floor(r*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const pick=pool.slice(0,count);
  if(!pick.some(o=>o.price<=balance)){const affordable=pool.find(o=>o.price<=balance);if(affordable)pick[pick.length-1]=affordable}
  return pick;
}
