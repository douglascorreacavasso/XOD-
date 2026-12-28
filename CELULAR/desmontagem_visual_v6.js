// Vista explodida conservadora: só componentes identificados explicitamente pelo catálogo.
export function planoVisual(spec,tipo){
 const grupos=spec?.grupos||{},pecas=spec?.pecas||[];
 const candidatos=Object.keys(grupos).filter(id=>grupos[id].anim===tipo);
 const conjunto=new Set(candidatos);
 const roots=candidatos.filter(id=>{let pa=grupos[id].parent,vistos=new Set([id]);while(pa){if(vistos.has(pa)||!Object.hasOwn(grupos,pa))return false;if(conjunto.has(pa))return false;vistos.add(pa);pa=grupos[pa].parent;}return true;});
 const indices=pecas.flatMap((p,i)=>!p.j&&p.n===tipo&&tipo==='esteira'?[i]:[]);
 return {grupos:roots,indices,representado:roots.length+indices.length>0};
}
export function deslocamentoVisual(p,idx,tam){
 const lado=Math.abs(p[0])>1e-6?Math.sign(p[0]):idx%2?1:-1;
 return [lado*tam*.62,tam*.16,(idx%3-1)*tam*.12];
}
// Referências e posições originais preservadas; não mover pivôs pais e filhos duas vezes.
export function criarVistaExplodida(spec,grupos,pecas,tam){
 let ativos=[],chave='';
 function restaurar(){for(const a of ativos)a.node.position.set(...a.original);ativos=[];chave='';}
 function aplicar(tipo,fase){
  const k=fase==='desmontado'?tipo:'';
  if(k===chave)return ativos.length;
  restaurar();if(!k)return 0;
  const p=planoVisual(spec,tipo),nodes=[...p.grupos.map(id=>grupos[id]),...p.indices.map(i=>pecas[i])].filter(Boolean);
  for(const [i,node] of nodes.entries()){const original=[node.position.x,node.position.y,node.position.z];const d=deslocamentoVisual(original,i,tam);ativos.push({node,original});node.position.set(...original.map((v,j)=>v+d[j]));}
  chave=k;return ativos.length;
 }
 return {aplicar,restaurar};
}
