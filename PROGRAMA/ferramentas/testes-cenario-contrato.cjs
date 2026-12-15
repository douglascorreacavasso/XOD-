'use strict';
function test(C){
 let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};
 const g={entry:"entry",flags:["learned"],nodes:[{id:"entry"},{id:"observe"},{id:"try"},{id:"goal",requiredGoal:true},{id:"return",exit:true}],edges:[{from:"entry",to:"observe"},{from:"observe",to:"try",grants:["learned"]},{from:"try",to:"observe"},{from:"try",to:"goal",requires:["learned"],reward:"task",once:true},{from:"goal",to:"observe"},{from:"goal",to:"return"},{from:"observe",to:"return"}]};
 check(C.checkGraph(g).status==="LOGICAL_GRAPH_PASS","valid retry and return");
 check(C.checkGraph({...g,edges:g.edges.filter(e=>e.to!=="return")}).status==="BLOCKED","missing exit");
 check(C.checkGraph({...g,edges:g.edges.map(e=>e.reward?{...e,once:false}:e)}).duplicateRewardEdges.length>0,"repeat reward");
 check(C.checkGraph({...g,edges:g.edges.filter(e=>e.to!=="goal")}).missingGoals.includes("goal"),"unreachable required goal");
 check(C.checkGraph({...g,nodes:[...g.nodes,{id:"trap"}],edges:[...g.edges,{from:"observe",to:"trap"}]}).trapped.some(x=>x.node==="trap"),"failure dead end");
 check(C.checkGraph(g,{maxStates:1}).status==="UNRESOLVED","budget fail closed");
 const existing=[{id:"bed",condition:.6,position:[1,0,1]}],ctx={occupied:[[0,0,0,1,1,1]],safeReturn:()=>true};
 let r=C.planLayer(existing,[{id:"wall",solid:true,bounds:[.5,0,.5,2,1,2]},{id:"finish",visualOnly:true}],ctx);check(r.accepted.length===1&&r.pending[0].id==="wall","defer solid over actor");check(existing[0].condition===.6,"preserve state");
 r=C.planLayer(existing,[{id:"new",solid:true,bounds:[1,0,0,2,1,1]}],ctx);check(r.accepted.length===1,"touch allowed");
 check(C.planLayer(existing,[{id:"new",solid:true,bounds:[1,0,0,2,1,1]}],{...ctx,safeReturn:()=>false}).accepted.length===0,"no certified return");
 let threw=false;try{C.planLayer(existing,[{id:"bed",visualOnly:true}],ctx)}catch(e){threw=true}check(threw,"stable identity");
 threw=false;try{C.planLayer(existing,[{id:"bad",visualOnly:true,solid:true}],ctx)}catch(e){threw=true}check(threw,"visual contract");
 return {checks:n,failed:0,scope:"synthetic logical graph and activation planning; not gameplay or spatial route proof"};
}
console.log(JSON.stringify(test(require('./cenario-contrato-experimental.cjs')),null,2));