import {runtime,motion} from './studio_runtime_v6.js';
export const LAB='M-MECANISMOS-V6', ID='plataforma';
export function mundoMecanismos(){
 const objects=[
 {id:'piso',name:'Piso',type:'box',x:0,y:-.2,z:0,w:20,h:.2,d:14,rot:0,color:'#536e75',terrainBase:true},
 {id:ID,name:'Plataforma por embarque',type:'slab',x:-3,y:0,z:0,w:2.8,h:.2,d:2.8,rot:0,color:'#c79b58',rule:{action:'cycle33',solid:true},motionCycle:{mode:'rider',speed:1.5,poses:[[0,0,0],[6,0,0]]}},
 {id:'parede',name:'Barreira lateral',type:'box',x:0,y:0,z:4,w:12,h:2,d:.3,rot:0,color:'#667b95'}];
 return {id:LAB,name:'Laboratório de mecanismos móveis',area:20,objects,portal:{spawn:{x:-6,y:0,z:0},elevation:0},worldRules:{entryCoins:0,returnFree:true},catalogMeta:{objective:'Embarcar, viajar pela plataforma, desembarcar e retornar.'}};
}
export function iniciarMecanismos(m,perfil){
 const profile={id:'xodo-v6',diameter:1.3,height:2.125,speed:1.5,step:perfil.subida/40,jump:0};
 return runtime.create(m,profile);
}
export function atualizar(s,dt,alvo,velocidade){
 if(!s||s.actor.dead||!Number.isFinite(dt)||dt<=0)return {andou:false};
 const a=s.actor,ant={x:a.x,z:a.z,y:a.y},p=s.objects.find(o=>o.id===ID),px=p?.x;
 const dx=alvo?alvo.x-a.x:0,dz=alvo?alvo.z-a.z:0,d=Math.hypot(dx,dz);
 const t=Math.min(.05,dt);s.profile.speed=Math.max(0,Math.min(5,Number.isFinite(velocidade)?velocidade:0));
 const f=d>0&&s.profile.speed>0?Math.min(1,d/(s.profile.speed*t))/d:0;
 runtime.update(s,t,{x:dx*f,z:dz*f});
 const transporte=Number.isFinite(px)&&Math.abs((p?.x??px)-px)>1e-8&&a.ground===ID;
 return {andou:!transporte&&Math.hypot(a.x-ant.x,a.z-ant.z)>1e-6,transporte,chegou:!!alvo&&Math.hypot(a.x-alvo.x,a.z-alvo.z)<.1};
}
export function posicoes(s){return s.objects.map(o=>({id:o.id,x:o.x,y:o.y,z:o.z,h:o.h}));}
export function validarMovimentos(w){return w.objects.filter(o=>o.motionCycle).map(o=>({id:o.id,valido:motion.valid(o.motionCycle),modo:o.motionCycle.mode}));}

// O primeiro contato de borda não é embarque completo: exigir toda a base sobre a plataforma piloto.
export function embarcou(s){const o=s.objects.find(q=>q.id===ID),a=s.actor,r=s.profile.diameter/2;return !!(o&&a.ground===ID&&Math.abs(a.x-o.x)<=o.w/2-r&&Math.abs(a.z-o.z)<=o.d/2-r);}
export function alvoEmbarque(s){const o=s.objects.find(q=>q.id===ID);return o&&!embarcou(s)?{x:o.x,z:o.z}:null;}
