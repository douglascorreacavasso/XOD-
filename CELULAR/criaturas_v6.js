// Encontros estáticos V6: contato geométrico e disposição declarada, sem combate, IA ou prêmio presumido.
import { tocou } from './mundo_regras_v6.js';
const TIPOS=new Set(['friendly','curious','neutral','hostile']);
const idOk=k=>typeof k==='string'&&k.length>0&&k.length<=60&&!['__proto__','constructor','prototype'].includes(k);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const inteiro=v=>Number.isSafeInteger(v)&&v>=0?Math.min(1000000,v):0;
export function estadoCriaturas(s){
 const mundos=Object.create(null);
 for(const [id,qs] of Object.entries(s?.mundos||{}).slice(0,1000)){
  if(!idOk(id)||!qs||typeof qs!=='object')continue;
  const m=Object.create(null);
  for(const [k,q] of Object.entries(qs).slice(0,500)){
   if(!idOk(k)||!TIPOS.has(q?.tipo))continue;
   m[k]={tipo:q.tipo,encontros:inteiro(q.encontros),dano:Number.isFinite(q.dano)?clamp(q.dano,0,1e6):0};
  }
  mundos[id]=m;
 }
 return {mundos};
}
export function especificacao(p){
 const r=p?.origem?.rule,c=p?.origem?.creature;
 if(!idOk(p?.id)||r?.action!=='creature'||r.solid!==false||!TIPOS.has(c?.disposition)||!Number.isFinite(r.damage)||r.damage<0||r.damage>100)return null;
 return {tipo:c.disposition,dano:c.disposition==='hostile'?r.damage:0};
}
export function iniciarEncontros(m){
 const freq=new Map();for(const p of m.pecas)freq.set(p.id,(freq.get(p.id)||0)+1);
 return {id:m.id,criaturas:m.pecas.filter(p=>freq.get(p.id)===1&&especificacao(p)),contatos:new Set(),saldo:new Map(),vistos:new Set()};
}
export function atualizarEncontros(X,s,p,dt){
 if(!s||!idOk(s.id)||![p?.x,p?.z,p?.y,dt,X?.competencias?.integridade].every(Number.isFinite)||dt<=0||X.competencias.integridade<=0)return {eventos:[],dano:0,morte:false};
 dt=Math.min(dt,.1);const eventos=[];let dano=0;
 X.criaturasV6??=estadoCriaturas(null);const mundos=X.criaturasV6.mundos;
 let memoria=mundos[s.id];if(!memoria&&Object.keys(mundos).length<1000)memoria=mundos[s.id]=Object.create(null);
 for(const c of s.criaturas){
  const spec=especificacao(c);
  if(!spec||!tocou(c,p.x,p.z,p.y)){s.contatos.delete(c.id);continue;}
  if(!s.contatos.has(c.id)){
   s.contatos.add(c.id);
   if(!s.vistos.has(c.id)){
    s.vistos.add(c.id);let q=memoria?.[c.id];if(!q&&memoria&&Object.keys(memoria).length<500)q=memoria[c.id]={tipo:spec.tipo,encontros:0,dano:0};
    if(q){q.tipo=spec.tipo;q.encontros=Math.min(1000000,q.encontros+1);}
    eventos.push({id:c.id,tipo:spec.tipo,nome:c.nome});
   }
  }
  if(spec.dano>0){const saldo=(s.saldo.get(c.id)||0)+spec.dano*dt,inteiro=Math.floor(saldo+1e-9);s.saldo.set(c.id,Math.max(0,saldo-inteiro));
   const d=Math.min(inteiro,Math.max(0,X.competencias.integridade-dano));dano+=d;const q=memoria?.[c.id];if(q)q.dano=Math.min(1e6,q.dano+d);}
 }
 X.competencias.integridade=Math.max(0,X.competencias.integridade-dano);
 return {eventos,dano,morte:X.competencias.integridade===0};
}
