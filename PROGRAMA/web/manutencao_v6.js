// Oficina gratuita de manutenção — piloto V6. Coordenadas do mundo em unidades Studio.
export const MUNDO_MANUTENCAO='M-MANUTENCAO';
export const ESTACAO_MANUTENCAO=Object.freeze({id:'bancada-v6',x:0,z:0.7,raio:1.4});
export function emEstacao({mundoId,estacaoId,x,z}={}) {
  const e=ESTACAO_MANUTENCAO;
  return mundoId===MUNDO_MANUTENCAO && estacaoId===e.id && Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x-e.x,z-e.z)<=e.raio;
}
export function mundoManutencao({socorro=false}={}) {
  const objects=[];
  const add=(id,type,x,z,w,h,d,y,color)=>objects.push({id,name:id,type,x,z,w,h,d,y,color,rot:0});
  add('piso','box',0,0,22,.2,22,-.2,'#344c53');
  add('parede-fundo','box',0,-9.7,19,3,.3,0,'#7d8e91');
  for(const x of [-9.7,9.7])add('parede-'+x,'box',x,0,.3,3,19,0,'#7d8e91');
  add('bancada-v6','box',0,-2.3,4,1.35,1.5,0,'#3b7983');
  add('armario','box',-5,-5,2,2.7,1.6,0,'#a1a5ad');
  add('estoque-pecas','box',5,-5,2,1.7,1.6,0,'#a1a5ad');
  add('area-servico','slab',0,.7,3.2,.04,3.2,0,'#63b0a2');
  const spawn=socorro?{x:0,y:0,z:.7}:{x:0,y:0,z:6};
  return {id:MUNDO_MANUTENCAO,name:'Oficina de manutenção gratuita',area:24,objects,portal:{spawn},worldRules:{entryCoins:0,returnFree:true},catalogMeta:{objective:'Diagnosticar e reparar peças ativas na bancada; retornar gratuitamente.'},stations:[{...ESTACAO_MANUTENCAO}]};
}
