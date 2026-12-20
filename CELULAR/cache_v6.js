// Cache com teto de entradas e bytes aproximados de strings UTF-16.
export function criarLRU(maxEntradas=40,maxBytes=16*1024*1024){
 const itens=new Map();let bytes=0;
 const peso=v=>typeof v==='string'?v.length*2:Infinity;
 return {get(k){if(!itens.has(k))return undefined;const v=itens.get(k);itens.delete(k);itens.set(k,v);return v;},set(k,v){if(itens.has(k)){bytes-=peso(itens.get(k));itens.delete(k);}const p=peso(v);if(p>maxBytes||maxEntradas<1)return;itens.set(k,v);bytes+=p;while(itens.size>maxEntradas||bytes>maxBytes){const id=itens.keys().next().value;bytes-=peso(itens.get(id));itens.delete(id);}},get size(){return itens.size;},get bytes(){return bytes;},clear(){itens.clear();bytes=0;}};
}
