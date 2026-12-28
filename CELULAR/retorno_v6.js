// Um único pedido de retorno por visita. Timer antigo não interfere na tentativa nova.
export function iniciarRetorno(visita){const t={fase:'ROTA'};visita.retornoV6=t;return t;}
export function atual(visita,t,fase){return !!(visita&&t&&visita.retornoV6===t&&t.fase===fase);}
export function falhar(visita,t){if(!atual(visita,t,'ROTA'))return false;t.fase='FALHA';return true;}
export function podeChegar(p,porta){return [p?.x,p?.z,p?.y,porta?.x,porta?.z,porta?.y].every(Number.isFinite)&&Math.hypot(p.x-porta.x,p.z-porta.z)<=10&&Math.abs(p.y-porta.y)<=4;}
export function travessia(visita,t,p,porta,emergencia=false){
 if(emergencia){if(!atual(visita,t,'FALHA'))return false;}
 else if(!atual(visita,t,'ROTA')||!podeChegar(p,porta))return false;
 t.fase='TRAVESSIA';return true;
}
export function invalidar(visita){if(visita?.retornoV6)visita.retornoV6.fase='CANCELADO';}
