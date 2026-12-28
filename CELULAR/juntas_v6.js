// Fonte geométrica comum à montagem e à auditoria, sem mudar IDs.
export function pecasMontagem(spec){return spec.pecas.map((p,i)=>/^c_drone_/.test(spec.id)&&p.k==='rbox'&&spec.pecas[i-1]?.k==='tor'&&p.s[1]<=.01?{...p,p:spec.pecas[i-1].p.slice()}:p);}
export const LIMITES=Object.freeze({perna:.30,braco:.20,garra:.12});
export function amortecerJunta(atual,alvo,dt,limite){if(!Number.isFinite(atual))atual=0;if(!Number.isFinite(alvo))alvo=0;if(!Number.isFinite(dt)||dt<=0)return Math.max(-limite,Math.min(limite,atual));const t=Math.max(-limite,Math.min(limite,alvo));return Math.max(-limite,Math.min(limite,atual+(t-atual)*(1-Math.exp(-Math.min(.1,dt)*12))));}
