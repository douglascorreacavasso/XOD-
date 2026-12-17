// Snapshot Studio-XODO js/xodo-body-assembly.js d2dc20f35616e2697516d7f5dfdd3aee2550b953
(function(G){'use strict';
const eq=(a,b,t=.0021)=>Math.abs(a-b)<=t,copy=o=>JSON.parse(JSON.stringify(o)),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
// A fábrica misturava canto inferior X/Z e centro. As exceções são os quatro auxiliares centrados,
// identificados por nome, dimensões, cor e extremidade do membro; não recentralizar esferas/cápsulas.
function correct(body){if(body.assemblyVersion===5)return copy(body);const b=copy(body);let changed=0;
for(let i=0;i<b.pecas.length;i++){let p=b.pecas[i];if(p.k!=='rbox')continue;const s=p.s,a=p.p;
const centered=p.n==='cabeca'||p.n==='esteira'||(p.c==='#26233a'&&eq(s[2],.01)&&b.pecas.some(q=>q.n==='cabeca'&&eq(q.p[0],a[0])&&eq(q.s[0]*.86,s[0])&&eq(q.s[1]*.5,s[1])))||
(p.c==='$2'&&eq(s[0],.05)&&eq(s[1],.085)&&eq(s[2],.035)&&b.pecas.some(q=>q.n==='cabeca'&&eq(Math.abs(q.p[0]-a[0]),q.s[0]*.84)&&eq(q.p[2],a[2])))||
(p.c==='#3b3f4d'&&b.pecas.some(q=>q.k==='cap'&&q.j===p.j&&eq(q.b[0],a[0])&&eq(q.b[2]+q.s[0]/.9*.5,a[2])&&eq(s[0],q.s[0]/.9*1.3)&&eq(s[1],q.s[0]/.9*.65)));
if(!centered){p.p=[+(a[0]+s[0]).toFixed(4),a[1],+(a[2]+s[2]).toFixed(4)];changed++}}
if(b.id==='c_ovo_0'){const p=(x,y)=>[x,y,.32*Math.sqrt(Math.max(0,1-(x/.32)**2-((y-.48)/.46)**2))];b.pal=['#fcfcff','#e8edf4'];b.pecas=[{k:'sph',p:[0,.48,0],s:[.32,.46,.32],c:'#fcfcff',n:'casca branca'}];for(let x of [-.082,.082])b.pecas.push({k:'sph',p:p(x,.56),s:[.017,.021,.013],c:'#35334a',n:'olho'});let xy=[[-.062,.48],[-.035,.455],[0,.448],[.035,.455],[.062,.48]];for(let i=1;i<xy.length;i++){let a=p(...xy[i-1]),z=p(...xy[i]);b.pecas.push({k:'cap',a,b:z,p:a.map((v,j)=>(v+z[j])/2),s:[.009],c:'#35334a',n:'sorriso'})}}
b.assemblyVersion=5;b.assemblyShiftCount=changed;return b}

const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function local(p,v){let [x,y,z]=sub(v,p.p);for(let i=2;i>=0;i--){let a=-(p.rot?.[i]||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);if(i===2)[x,y]=[x*c-y*s,x*s+y*c];if(i===1)[x,z]=[x*c+z*s,-x*s+z*c];if(i===0)[y,z]=[y*c-z*s,y*s+z*c]}return [x,y,z]}
function sdf(p,v){if(p.k==='cap'){let d=sub(p.b,p.a),q=sub(v,p.a),t=clamp(dot(q,d)/(dot(d,d)||1),0,1);return Math.hypot(...q.map((x,i)=>x-d[i]*t))-p.s[0]}let [x,y,z]=local(p,v),s=p.s,r=p.r||0;
if(p.k==='sph')return (Math.hypot(x/s[0],y/s[1],z/s[2])-1)*Math.min(...s);
if(p.k==='tor')return Math.hypot(Math.hypot(x,z)-s[0],y)-s[1];
let w;if(p.k==='rbox'||p.k==='tela'){let a=p.k==='tela'?[s[0],s[1],.012]:s;r=Math.min(p.k==='tela'?.01:r,Math.min(...a)*.98);w=[Math.abs(x)-a[0]+r,Math.abs(y)-a[1]+r,Math.abs(z)-a[2]+r]}else if(p.k==='cyl'){r=Math.min(r,Math.min(...s)*.85);w=[Math.hypot(x,z)-s[0]+r,Math.abs(y)-s[1]+r]}else throw Error('Tipo '+p.k);return Math.hypot(...w.map(x=>Math.max(0,x)))+Math.min(0,Math.max(...w))-r}
function points(p,piece){const m=piece(p,1);return m.v.concat(p.k==='tor'?[]:[p.p],p.k==='cap'?[p.a,p.b]:[])}
function graph(parts,piece){let pts=parts.map(p=>points(p,piece)),n=parts.length,parents=Array.from({length:n},(_,i)=>i),find=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i},join=(i,j)=>{let a=find(i),b=find(j);if(a!==b)parents[b]=a};let candidates=[];
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let a=parts[i],b=parts[j],best=Infinity;for(let v of pts[i]){let d=sdf(b,v);if(d<best)best=d;if(best<=.001)break}if(best>.001)for(let v of pts[j]){let d=sdf(a,v);if(d<best)best=d;if(best<=.001)break}if(best<=.001)join(i,j);else candidates.push({i,j,gap:best})}
return {pts,find,join,candidates,components:()=>new Set(parts.map((_,i)=>find(i))).size}}
function bridge(a,b,r,j,name='encaixe mecanico N5'){const d=dist(a,b);let p=d<1e-8?{k:'sph',p:a.slice(),s:[r,r,r],c:'#aab1c0',n:name}:{k:'cap',a:a.slice(),b:b.slice(),p:a.map((x,i)=>(x+b[i])/2),s:[r],c:'#aab1c0',n:name};if(j)p.j=j;return p}
function closest(v,parts,piece){let d=Infinity,best=null;for(let p of parts)for(let q of points(p,piece)){let n=dist(v,q);if(n<d){d=n;best=q}}return {d,best}}
function connectPartition(parts,j,piece){if(!parts.length)return [];const g=graph(parts,piece),links=[];
for(let e of g.candidates.sort((a,b)=>a.gap-b.gap)){if(g.find(e.i)===g.find(e.j))continue;let a,b,d=Infinity;for(let x of g.pts[e.i])for(let y of g.pts[e.j]){let l=dist(x,y);if(l<d){a=x;b=y;d=l}}if(!a)throw Error('Conector inválido');links.push(bridge(a,b,clamp(d*.22+.008,.012,.035),j));g.join(e.i,e.j)}return links}
function repair(raw,piece){let body=correct(raw);if(body.assemblyVerified===5&&body.assemblyReport?.jointAnchors!==undefined)return body;let old=body.pecas.filter(p=>!['encaixe mecanico N5','pivo mecanico N5'].includes(p.n)),before=graph(old,piece).components(),parts=old.slice(),links=[],groups=Object.entries(body.grupos||{}),anchorCount=0;
const add=p=>{parts.push(p);links.push(p)};const partition=j=>parts.filter(p=>(p.j||null)===(j||null));
function anchor(j,pivot){let subset=partition(j);if(!subset.length)throw Error('Sem estrutura para '+body.id+'/'+j);if(subset.some(p=>sdf(p,pivot)<-.002))return;const {d,best}=closest(pivot,subset,piece);if(!best)throw Error('Pivô sem superfície');add(bridge(pivot,best,clamp(d*.22+.012,.014,.04),j,'pivo mecanico N5'));anchorCount++}
for(const [id,g] of groups){delete g.parent;if(!partition(id).length)continue;
if(g.anim==='garra'){let candidates=groups.filter(([other,gd])=>other!==id&&gd.anim==='braco'&&partition(other).length).map(([other])=>({other,d:Math.min(...partition(other).map(p=>sdf(p,g.pv)))})).sort((a,b)=>a.d-b.d);if(candidates[0]?.d<.16)g.parent=candidates[0].other}
anchor(id,g.pv);anchor(g.parent||null,g.pv)}
for(let id of [null,...groups.map(([id])=>id)]){let p=partition(id);for(let b of connectPartition(p,id,piece))add(b)}
let after=graph(parts,piece).components();if(after!==1)throw Error('Componentes desconectados '+body.id+': '+after);
for(let [id,g] of groups){let own=partition(id);if(!own.length)continue;let parent=partition(g.parent||null);if(!own.some(p=>sdf(p,g.pv)<=0)||!parent.some(p=>sdf(p,g.pv)<=0))throw Error('Pivô não ancorado '+body.id+'/'+id);if(graph(own,piece).components()!==1)throw Error('Grupo desconectado '+body.id+'/'+id)}
body.pecas=parts;body.assemblyVerified=5;body.assemblyReport={before,after,links:links.length,jointAnchors:anchorCount,groups:groups.filter(([id])=>partition(id).length).length,maxLink:Math.max(0,...links.filter(p=>p.k==='cap').map(p=>dist(p.a,p.b)))};return body}
const api={correct,repair,graph,sdf};if(typeof module==='object'&&module.exports)module.exports=api;else G.XodoAssembly=api;
})(globalThis);
