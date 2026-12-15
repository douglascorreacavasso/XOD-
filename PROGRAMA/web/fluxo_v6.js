// Fluxo de referência V6. Evidência exigida; não confundir contrato preliminar com cenário homologado.
const TIPOS=new Set(['world','room']);
export function contratoValido(c){return !!(c&&typeof c.id==='string'&&TIPOS.has(c.tipo)&&Array.isArray(c.acoes)&&c.acoes.every(a=>typeof a.id==='string'&&Number.isInteger(a.quantidade)&&a.quantidade>0)&&new Set(c.acoes.map(a=>a.id)).size===c.acoes.length);}
export function iniciar(c){if(!contratoValido(c))throw Error('Contrato inválido');return {id:c.id,fase:'ENTRADA',observacoes:0,tentativas:0,acertos:0,erros:0,retorno:null,acoes:[]};}
export function transicao(c,s,event){
 if(!contratoValido(c)||s?.id!==c.id||!event||typeof event.tipo!=='string')return {ok:false};
 const v={...s,acoes:[...s.acoes]}, t=event.tipo, f=s.fase;
 if(t==='RECUPERAR'&&f!=='SALVO'&&f!=='PERSISTIR'){if(event.confirmado!==true)return {ok:false};v.retorno='EMERGENCIA';v.fase='PERSISTIR';}
 else if(f==='ENTRADA'&&t==='ENTRAR'&&event.posicaoValidada===true)v.fase='OBSERVAR';
 else if(f==='OBSERVAR'&&t==='OBSERVAR'&&event.evidencia===true){v.observacoes++;v.fase='ESCOLHER';}
 else if(f==='ESCOLHER'&&t==='ESCOLHER'&&c.acoes.some(a=>a.id===event.acao)){v.acao=event.acao;v.fase='EXECUTAR';}
 else if(f==='EXECUTAR'&&t==='RESULTADO'&&typeof event.sucesso==='boolean'&&event.evidencia===true){v.tentativas++;if(event.sucesso)v.acertos++;else v.erros++;v.acoes.push({id:v.acao,sucesso:event.sucesso});delete v.acao;v.fase='AVALIAR';}
 else if(f==='AVALIAR'&&t==='AVALIAR')v.fase='ESCOLHER';
 else if(['OBSERVAR','ESCOLHER','EXECUTAR','AVALIAR'].includes(f)&&['RECUSAR','SEM_ENERGIA','DESISTIR','RETORNAR'].includes(t))v.fase='RETORNO';
 else if(f==='RETORNO'&&t==='CHEGAR_PORTA'&&event.chegadaFisica===true){v.retorno='FISICO';v.fase='PERSISTIR';}
 else if(f==='PERSISTIR'&&t==='SALVAR'&&event.persistido===true)v.fase='SALVO';
 else return {ok:false};
 return {ok:true,estado:v};
}
