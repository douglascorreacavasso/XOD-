// Auditoria conservadora de encaixes: amostras de superfície e SDF de primitivas.
// Contatos de montagem e sobreposições intencionais não são automaticamente aprovados.
export function auditarCorpos(data,M,R,A,pecasMontagem){
 const eps=.003,contact=.001,profile={diameter:1.3,height:2.125,speed:1.5};
 const states=[{distance:0,gain:0,heading:0,time:0},...Array.from({length:4},(_,i)=>({distance:(i+1)*profile.diameter*.85/5,gain:1,heading:0,time:(i+1)*.17,rotorPhase:(i+1)*Math.PI*.4}))];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const bounds=v=>{const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const p of v)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}return {lo,hi};};
 const near=(a,b,e=0)=>a.lo.every((v,i)=>v<=b.hi[i]+e&&b.lo[i]<=a.hi[i]+e);
 const rows=[];let pairs=0,posePairs=0,samples=0,rotors=0;
 for(const b of data){
  const raw=pecasMontagem(b),n=raw.length,parts=raw.map((p,i)=>{const vs=M.piece(p,1).v;const v=vs.slice();if(p.k!=='tor'&&A.sdf(p,p.p)<-eps)v.push(p.p);if(p.k==='cap')v.push(p.a,p.b);return {group:p.j||null,mesh:{v},source:{kind:p.k,center:p.p,size:p.s,rotation:p.rot||[0,0,0],rotor:p!==b.pecas[i]}};});
  rotors+=raw.filter((p,i)=>p!==b.pecas[i]).length;
  const parent=Array.from({length:n},(_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},join=(i,j)=>{parent[find(i)]=find(j);};
  const bb=parts.map(p=>bounds(p.mesh.v)),rest=new Set(),emergent=new Set(),independent=new Set(),pivots=[];
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){pairs++;if(!near(bb[i],bb[j],contact))continue;let gap=Infinity;for(const v of parts[i].mesh.v)gap=Math.min(gap,A.sdf(raw[j],v));for(const v of parts[j].mesh.v)gap=Math.min(gap,A.sdf(raw[i],v));if(gap<=contact)join(i,j);if(gap<-eps)rest.add(i+':'+j);}
  const components=new Set(parent.map((_,i)=>find(i))).size;
  for(const [id,g] of Object.entries(b.grupos||{})){const own=raw.filter(p=>p.j===id),pa=raw.filter(p=>(p.j||null)===(g.parent||null));if(!g.pv?.every(Number.isFinite)||!own.some(p=>A.sdf(p,g.pv)<=contact)||!pa.some(p=>A.sdf(p,g.pv)<=contact))pivots.push(id);}
  let invalid=0;try{
   const rig=R.prepare({id:b.id,locomotion:b.loco,groups:b.grupos,parts}),sizes=parts.map(p=>p.mesh.v.length);
   const sig=parts.map((p,i)=>{const a=[rig.motors[i]],g0=p.group;let g=rig.groups[g0]?.parent;while(g){a.push(rig.groupMotor[g]);g=rig.groups[g]?.parent;}return JSON.stringify(a);});
   for(let i=0;i<n;i++){const p=raw[i].p;parts[i].mesh.v.push(p,add(p,[1,0,0]),add(p,[0,1,0]),add(p,[0,0,1]));}
   for(let k=0;k<states.length;k++){const posed=R.pose(rig,states[k],profile),vs=posed.map((p,i)=>p.vertices.slice(0,sizes[i])),bs=vs.map(bounds),frames=posed.map((p,i)=>{const o=p.vertices[sizes[i]],ax=[1,2,3].map(j=>sub(p.vertices[sizes[i]+j],o)),s=dot(ax[0],ax[0]);if(!(s>0)||!Number.isFinite(s))throw Error('frame');return v=>add(raw[i].p,ax.map(a=>dot(sub(v,o),a)/s));});samples++;if(vs.some(v=>v.some(p=>!p.every(Number.isFinite))))invalid++;if(k===0)continue;
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(sig[i]===sig[j])continue;posePairs++;if(!near(bs[i],bs[j]))continue;const key=i+':'+j;if(rest.has(key)||emergent.has(key))continue;let depth=0;for(const v of vs[i]){depth=Math.max(depth,-A.sdf(raw[j],frames[j](v)));if(depth>eps)break;}if(depth<=eps)for(const v of vs[j]){depth=Math.max(depth,-A.sdf(raw[i],frames[i](v)));if(depth>eps)break;}if(depth>eps){emergent.add(key);if(raw[i].j&&raw[j].j&&raw[i].j!==raw[j].j)independent.add(key);}}
   }
  }catch(e){invalid++;}
  rows.push({id:b.id,components,pivots,rest:rest.size,emergent:emergent.size,independent:independent.size,invalid,encaixesOK:components===1&&!pivots.length,triagemOK:components===1&&!pivots.length&&!rest.size&&!emergent.size&&!invalid});
 }
 return {total:rows.length,encaixesOK:rows.filter(r=>r.encaixesOK).length,triagemOK:rows.filter(r=>r.triagemOK).length,corposComPivo:rows.filter(r=>r.pivots.length).length,corposDesconectados:rows.filter(r=>r.components>1).length,corposComEmergentes:rows.filter(r=>r.emergent).length,invalidos:rows.filter(r=>r.invalid).length,rest:rows.reduce((s,r)=>s+r.rest,0),emergent:rows.reduce((s,r)=>s+r.emergent,0),pairs,posePairs,samples,rotors,rows};
}
