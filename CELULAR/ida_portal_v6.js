// Identidade de tentativa: callbacks antigos nunca podem confirmar uma ida nova.
export function iniciar(porta,dono,entradaId){if(porta.ida)return null;const t={dono,entradaId,fase:'ROTA',reservada:false};porta.ida=t;return t;}
export function atual(porta,t,dono,fase){return !!t&&porta.ida===t&&t.dono===dono&&(!fase||t.fase===fase);}
export function comecar(porta,t,dono){if(!atual(porta,t,dono,'ROTA'))return false;t.fase='TRAVESSIA';return true;}
export function liquidar(porta,t,dono,sucesso,finalizar){if(!atual(porta,t,dono))return false;if(t.reservada)finalizar(t.dono,t.entradaId,!!sucesso);t.reservada=false;t.fase=sucesso?'CONFIRMADA':'CANCELADA';porta.ida=null;return true;}
export function cancelar(porta,finalizar){const t=porta.ida;if(!t)return false;return liquidar(porta,t,t.dono,false,finalizar);}
