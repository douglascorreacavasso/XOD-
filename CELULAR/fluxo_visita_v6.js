// Adaptador de fluxo para eventos efetivamente executados; não homologa objetivos do cenário.
import { iniciar, transicao } from './fluxo_v6.js';
const ACOES=['explorar','collect','livro','experimento','hipotese','criatura','sensor_proximidade'];
const idOk=id=>typeof id==='string'&&id.length>0&&id.length<=60&&!['__proto__','constructor','prototype'].includes(id);
const n=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,1000000):0;
export function estadoFluxos(s){
 const mundos=Object.create(null);
 for(const [id,q] of Object.entries(s?.mundos||{}).slice(0,1000)){
  if(!idOk(id)||!q||!['FISICO','EMERGENCIA'].includes(q.ultimoRetorno))continue;
  const acoes=Object.create(null);for(const k of ACOES)if(q.acoes?.[k])acoes[k]={ok:n(q.acoes[k].ok),erro:n(q.acoes[k].erro)};
  mundos[id]={visitas:n(q.visitas),fisicos:n(q.fisicos),emergencias:n(q.emergencias),ultimoRetorno:q.ultimoRetorno,acoes};
 }
 return {mundos};
}
export function iniciarVisita(m,{posicaoValidada=false,museu=false,criaturas=false,sensor=false}={}){
 if(!idOk(m?.id)||!posicaoValidada)return null;
 const ids=['explorar'];if(m.coletas?.length)ids.push('collect');if(m.livros?.length)ids.push('livro');if(museu)ids.push('experimento','hipotese');if(criaturas)ids.push('criatura');if(sensor)ids.push('sensor_proximidade');
 const contrato={id:m.id,tipo:'world',acoes:ids.map(id=>({id,quantidade:1}))};
 const s={contrato,estado:iniciar(contrato),distancia:0,explorou:false,finalizado:false,totais:Object.create(null)};
 avancar(s,{tipo:'ENTRAR',posicaoValidada:true});return s;
}
function avancar(s,e){const r=transicao(s.contrato,s.estado,e);if(!r.ok)return false;s.estado=r.estado;return true;}
export function resultado(s,acao,sucesso,evidencia){
 if(!s||s.finalizado||evidencia!==true||typeof sucesso!=='boolean'||!s.contrato.acoes.some(a=>a.id===acao))return false;
 if(s.estado.fase==='OBSERVAR'&&!avancar(s,{tipo:'OBSERVAR',evidencia:true}))return false;
 if(!avancar(s,{tipo:'ESCOLHER',acao})||!avancar(s,{tipo:'RESULTADO',sucesso,evidencia:true})||!avancar(s,{tipo:'AVALIAR'}))return false;
 const q=s.totais[acao]||{ok:0,erro:0};q[sucesso?'ok':'erro']++;s.totais[acao]=q;
 s.estado.acoes=s.estado.acoes.slice(-64);return true;
}
export function deslocamento(s,dist){
 if(!s||s.finalizado||!Number.isFinite(dist)||dist<=0)return false;
 s.distancia+=dist;if(!s.explorou&&s.distancia>=1){s.explorou=resultado(s,'explorar',true,true);return s.explorou;}return false;
}
export function finalizar(X,s,{fisico=false,emergencia=false}={}){
 if(!s||s.finalizado||fisico===emergencia)return false;
 const estado=estadoFluxos(X.fluxosV6),id=s.contrato.id;
 if(!Object.hasOwn(estado.mundos,id)&&Object.keys(estado.mundos).length>=1000)return false;
 if(fisico){if(!avancar(s,{tipo:'RETORNAR'})||!avancar(s,{tipo:'CHEGAR_PORTA',chegadaFisica:true}))return false;}
 else if(!avancar(s,{tipo:'RECUPERAR',confirmado:true}))return false;
 const q=estado.mundos[id]||{visitas:0,fisicos:0,emergencias:0,acoes:Object.create(null)};
 q.visitas++;q[fisico?'fisicos':'emergencias']++;q.ultimoRetorno=s.estado.retorno;
 for(const [k,v] of Object.entries(s.totais)){const a=q.acoes[k]||{ok:0,erro:0};a.ok+=v.ok;a.erro+=v.erro;q.acoes[k]=a;}
 estado.mundos[id]=q;X.fluxosV6=estado;s.finalizado=true;return true;
}
export function confirmarGravacao(s,ok){return !!(s?.finalizado&&ok===true&&avancar(s,{tipo:'SALVAR',persistido:true}));}
