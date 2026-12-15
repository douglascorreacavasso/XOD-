'use strict';
function scenarioCore(){
 const clone=x=>JSON.parse(JSON.stringify(x)),valid=(c,m)=>{if(!c)throw Error(m)},uniq=a=>new Set(a).size===a.length;
 // Logical reachability over finite flags. Edges are declarations, not geometric or timing evidence.
 function checkGraph(g,{maxStates=50000}={}){
  valid(g&&Array.isArray(g.nodes)&&Array.isArray(g.edges)&&Number.isInteger(maxStates)&&maxStates>0,"Grafo inválido");
  const nodes=new Map(g.nodes.map(n=>[n.id,n]));valid(nodes.size===g.nodes.length&&nodes.has(g.entry)&&g.nodes.every(n=>typeof n.id==="string"&&n.id.length),"Nós inválidos");
  const flags=g.flags||[];valid(Array.isArray(flags)&&flags.length<=24&&uniq(flags),"Flags inválidas");
  const allowed=new Set(flags),rewards=new Set(),edges=new Map();
  for(const e of g.edges){valid(nodes.has(e.from)&&nodes.has(e.to),"Aresta órfã");valid([...(e.requires||[]),...(e.grants||[])].every(x=>allowed.has(x)),"Flag ausente");if(e.reward){valid(typeof e.reward==="string"&&e.reward.length,"Recompensa inválida");rewards.add(e.reward)}if(!edges.has(e.from))edges.set(e.from,[]);edges.get(e.from).push(e)}
  valid(rewards.size<=24,"Recompensas demais");let states=[],keys=new Map(),links=[],duplicates=[],limit=false;
  function put(node,flags,reward){let k=JSON.stringify([node,[...flags].sort(),[...reward].sort()]);if(keys.has(k))return keys.get(k);if(states.length>=maxStates){limit=true;return -1}let i=states.length;keys.set(k,i);states.push({node,flags,reward});links.push([]);return i}
  put(g.entry,new Set(),new Set());for(let i=0;i<states.length&&!limit;i++){let s=states[i];for(let e of edges.get(s.node)||[]){if(!(e.requires||[]).every(k=>s.flags.has(k)))continue;
    if(e.reward&&s.reward.has(e.reward)&&e.once!==true)duplicates.push({node:s.node,reward:e.reward});
    let next=put(e.to,new Set([...s.flags,...(e.grants||[])]),new Set([...s.reward,...(e.reward?[e.reward]:[])]));if(next>=0)links[i].push(next)
  }}
  const reverse=states.map(()=>[]);for(let i=0;i<links.length;i++)for(let j of links[i])reverse[j].push(i);
  const exit=states.map((s,i)=>nodes.get(s.node).exit===true?i:-1).filter(i=>i>=0),reach=new Set(exit),queue=exit.slice();for(let i=0;i<queue.length;i++)for(let p of reverse[queue[i]])if(!reach.has(p)){reach.add(p);queue.push(p)}
  const visited=new Set(states.map(s=>s.node)),trapped=states.filter((s,i)=>!reach.has(i)).map(s=>({node:s.node,flags:[...s.flags]})),unreachable=g.nodes.filter(n=>!visited.has(n.id)).map(n=>n.id);
  const missingGoals=g.nodes.filter(n=>n.requiredGoal===true&&!visited.has(n.id)).map(n=>n.id);
  return {status:limit?"UNRESOLVED":trapped.length||duplicates.length||missingGoals.length||!exit.length?"BLOCKED":"LOGICAL_GRAPH_PASS",states:states.length,trapped,unreachable,missingGoals,duplicateRewardEdges:duplicates,limit};
 }
 // Activation only; never mutates current scene or overwrites owned/collected state.
 // Bounds are [minX,minY,minZ,maxX,maxY,maxZ]; all true solids must be provided.
 function planLayer(current,additions,context){
  valid(Array.isArray(current)&&Array.isArray(additions)&&context&&Array.isArray(context.occupied)&&typeof context.safeReturn==="function","Contexto inválido");
  const box=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&[0,1,2].every(i=>b[i]<b[i+3]),over=(a,b)=>[0,1,2].every(i=>a[i]<b[i+3]-1e-7&&a[i+3]>b[i]+1e-7);
  valid(context.occupied.every(box),"Volume ocupado inválido");
  const ids=new Set(current.map(x=>x.id));valid(ids.size===current.length,"IDs atuais duplicados");const accepted=[],pending=[];
  for(let a of additions){valid(a&&typeof a.id==="string"&&a.id.length&&!ids.has(a.id),"ID novo duplicado");ids.add(a.id);
   if(a.visualOnly===true){valid(a.solid!==true&&!a.behavior,"Visual não pode alterar mecânica");accepted.push(clone(a));continue}
   if(a.solid===true){valid(box(a.bounds),"Sólido sem volume");if([...context.occupied,...accepted.filter(x=>x.solid).map(x=>x.bounds)].some(b=>over(a.bounds,b))){pending.push({id:a.id,reason:"OCCUPIED"});continue}}
   accepted.push(clone(a));
  }
  if(!context.safeReturn([...current,...accepted]))return {status:"DEFERRED_RETURN_UNVERIFIED",accepted:[],pending:[...pending,...accepted.map(x=>({id:x.id,reason:"RETURN_UNVERIFIED"}))]};
  return {status:pending.length?"PARTIAL_DEFERRED":"READY_FOR_VALIDATED_COMMIT",accepted,pending};
 }
 return {checkGraph,planLayer};
}
module.exports=scenarioCore();
