// Dimensões de montagem das formas narrativas básicas. Não altera catálogo N5.
export function geometriaBasica(p){
 const T=p.tam;if(!Number.isFinite(T)||T<=0)throw Error('Tamanho corporal inválido');
 return {frente:T*(p.tipo==='tv'?.31:p.tipo==='caixa'?.43:.46),quadril:T*(p.pernas?.11:.075),ombro:T*.12,auraY:T*.94};
}
