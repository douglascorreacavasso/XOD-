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

// Serviço avançado: transação em etapas. A integridade só muda após a montagem e o teste.
// Em caso de interrupção, a peça original permanece instalada; estoque comprado é preservado.
export const PRECOS=Object.freeze({roda:50,esteira:80,perna:60,braco:70,garra:40,motor:120});
export const NIVEL_OFICINA=31;
const tipos=Object.keys(PRECOS),num=v=>Number.isSafeInteger(v)&&v>=0?v:0;
export function estadoOficina(s,{restaurando=false}={}){
 const estoque={},historico=[];
 for(const k of tipos){const n=Math.min(99,num(s?.estoque?.[k]));if(n)estoque[k]=n;}
 for(const h of (Array.isArray(s?.historico)?s.historico:[]).slice(-200)){
  if(tipos.includes(h?.tipo)&&['reparo','troca'].includes(h?.modo)&&Number.isFinite(h.antes)&&h.antes>=0&&h.antes<=100)historico.push({tipo:h.tipo,modo:h.modo,antes:h.antes,custo:num(h.custo)});
 }
 const q=s?.servico,servico=!restaurando&&tipos.includes(q?.tipo)&&['diagnostico','desmontado','montado'].includes(q?.fase)&&Number.isFinite(q.antes)&&q.antes>=0&&q.antes<100?{tipo:q.tipo,fase:q.fase,antes:q.antes,modo:['reparo','troca'].includes(q.modo)?q.modo:null}:null;
 return {estoque,historico,servico};
}
export function emServico(X){return !!X?.oficinaV6?.servico;}
const falha=texto=>({ok:false,texto});
export function operarOficina(X,acao,tipo,c={},nivel=0){
 if(acao==='cancelar'&&X.oficinaV6?.servico?.tipo===tipo){cancelarInterrupcao(X);return {ok:true,texto:'Serviço cancelado. Peça original e estoque preservados.'};}
 if(!Number.isFinite(nivel)||nivel<NIVEL_OFICINA||!emEstacao(c)||X.dormindo||X.hibernando)return falha('Serviço avançado exige nível 31 e presença acordada na bancada.');
 if(!tipos.includes(tipo)||!X.desgaste?.ativas?.includes(tipo))return falha('Componente incompatível com o corpo atual.');
 const v=X.desgaste.pecas[tipo],s=estadoOficina(X.oficinaV6),q=s.servico;
 if(!Number.isFinite(v)||v<0||v>100||!Number.isSafeInteger(X.economia?.moedas)||X.economia.moedas<0)return falha('Estado inválido.');
 const ok=texto=>{X.oficinaV6=s;return {ok:true,texto};};
 if(acao==='comprar'){
  if(q)return falha('Finalize ou cancele o serviço antes de comprar.');
  if((s.estoque[tipo]||0)>=99||X.economia.moedas<PRECOS[tipo])return falha('Estoque cheio ou saldo insuficiente.');
  X.economia.moedas-=PRECOS[tipo];s.estoque[tipo]=(s.estoque[tipo]||0)+1;return ok('Peça sobressalente adicionada ao estoque.');
 }
 if(acao==='diagnosticar'){
  if(q||v===100)return falha('Já existe serviço ou a peça está íntegra.');
  s.servico={tipo,fase:'diagnostico',antes:v,modo:null};return ok('Diagnóstico: '+tipo+' com '+v.toFixed(1)+'% de integridade.');
 }
 if(!q||q.tipo!==tipo||q.antes!==v)return falha('Diagnóstico ausente ou desatualizado.');
 if(acao==='cancelar'){s.servico=null;return ok('Serviço cancelado. Peça original e estoque preservados.');}
 if(acao==='desmontar'&&q.fase==='diagnostico'){q.fase='desmontado';return ok('Componente em desmontagem na bancada. Locomoção bloqueada.');}
 if(['reparo','troca'].includes(acao)&&q.fase==='desmontado'){
  if(acao==='troca'&&!(s.estoque[tipo]>0))return falha('Não há sobressalente compatível.');
  if(acao==='reparo'&&X.economia.moedas<Math.ceil(PRECOS[tipo]*.6*(100-v)/100))return falha('Saldo insuficiente.');
  q.modo=acao;q.fase='montado';return ok('Montagem preparada; confirme o teste final.');
 }
 if(acao==='testar'&&q.fase==='montado'){
  const custo=q.modo==='reparo'?Math.ceil(PRECOS[tipo]*.6*(100-v)/100):0;
  if(q.modo==='troca'&&!(s.estoque[tipo]>0)||X.economia.moedas<custo||!q.modo)return falha('Recursos insuficientes.');
  if(q.modo==='troca')s.estoque[tipo]--;else X.economia.moedas-=custo;
  X.desgaste.pecas[tipo]=100;s.historico.push({tipo,modo:q.modo,antes:v,custo});s.historico=s.historico.slice(-200);s.servico=null;
  return ok('Serviço concluído: '+tipo+' restaurado a 100%.');
 }
 return falha('Etapa não permitida.');
}
export function cancelarInterrupcao(X){if(emServico(X))X.oficinaV6=estadoOficina(X.oficinaV6,{restaurando:true});}
