// Convenção explícita: Studio nativo sobe para -Z local. Vale t00 e laboratório V6
// são circuitos previamente validados em +X; preservar seus contratos legados.
// Não altera coordenadas, IDs nem arquivos originais do Studio.
export function eixoRampaMundo(id){return id==='t00'||id==='M-FISICA-V6'?'+X':'-Z';}
export function eixoRampa(p){return p.rampAxis==='-Z'?'-Z':'+X';}
export function fracaoRampa(p,u,v){return Math.max(0,Math.min(1,eixoRampa(p)==='-Z'?.5-v/p.d:.5+u/p.w));}
export function inclinacaoRampa(p){return p.h/(eixoRampa(p)==='-Z'?p.d:p.w);}
