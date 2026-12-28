// Snapshot do Studio-XODO/js/xodo-body-rig.js, blob 3eb48039b6a9c1b1bf5f6710cac6b255dd66746e
(function(G){'use strict';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=Number.isFinite;
const defaults={ovo:'c_ovo_0',base:'c_oscilante_0',pernas:'c_pernas_simples_0',avancado:'c_humanoide_completo_0',rodas2:'c_duas_rodas_0',rodas4:'c_quatro_rodas_0',esteiras:'c_esteiras_0',rodas_garras:'c_bracos_garras_0',quadrupede:'c_quatro_pernas_0',hexapode:'c_seis_pernas_0',bipede_bracos:'c_humanoide_inicial_0',garra_escalada:'c_garras_caranguejo_0',humanoide:'c_humanoide_completo_0',hibrido:'c_hibrido_0'};
function state(){return {distance:0,gain:0,heading:0,time:0,rotorPhase:0}}
function advance(m,dx,dz,dt,active,speed=1){if(![dx,dz,dt,speed].every(finite)||dt<=0)return m;let dist=active?Math.hypot(dx,dz):0,target=clamp(dist/dt/Math.max(.1,speed),0,1);m.gain+=(target-m.gain)*(1-Math.exp(-dt*12));m.distance+=dist;m.time=(m.time||0)+dt;m.rotorPhase=((m.rotorPhase||0)+18*m.gain*dt)%TAU;if(dist>1e-7)m.heading=Math.atan2(dx,dz);return m}
function rotate(v,p,axis,angle){let x=v[0]-p[0],y=v[1]-p[1],z=v[2]-p[2],c=Math.cos(angle),s=Math.sin(angle);if(axis==='x')[y,z]=[y*c-z*s,y*s+z*c];else if(axis==='y')[x,z]=[x*c+z*s,-x*s+z*c];else [x,y]=[x*c-y*s,x*s+y*c];return [x+p[0],y+p[1],z+p[2]]}
function bounds(vertices){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const v of vertices)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i])}return {lo,hi}}
function radial(v,p,axis){let i='xyz'.indexOf(axis);return Math.hypot(...v.map((x,j)=>j===i?0:x-p[j]))}
function classify(model,part,groups,springTop){let q=part.source||{},id=model.id,p=q.center||[0,0,0],g=groups[part.group],loco=model.locomotion;
const spin=(type,axis,pivot,radius,side=1)=>({type,axis,pivot,radius:Math.max(.03,radius),max:Math.PI,side});
const swing=(type,axis,pivot,max,side=1)=>({type,axis,pivot,max,side});
if(q.rotor)return spin('rotor','y',p,q.size[0],Math.sign(p[0]*p[2])||1);
if(g){let side=g.lado<0?-1:1;if(g.anim==='roda')return spin('wheel','x',g.pv,g.radius);if(g.anim==='perna')return swing('leg','x',g.pv,.30,side);if(g.anim==='garra')return swing('claw','y',g.pv,.12,side);if(g.anim==='braco'){if(/^c_(libelula|passaro)_/.test(id)||/_asas$/.test(id))return swing('wing','z',g.pv,.36,side);if(/^c_peixe_/.test(id))return swing('fin','y',g.pv,.28,side);return swing('arm','x',g.pv,.20,-side)}}
if(loco==='esteira'&&q.kind==='cyl'&&Math.abs(Math.abs(q.rotation?.[2]||0)-90)<1&&q.size[1]<=.012)return spin('track-roller','x',p,q.size[0]);
if(/^c_totem_/.test(id)&&q.kind==='cyl'&&p[1]<.06)return spin('base-wheel','y',p,q.size[0]);
if(loco==='rolar'&&(q.kind==='sph'||q.kind==='tor')){let first=model.parts[0]?.source;if(first?.kind==='sph'&&Math.hypot(...p.map((v,i)=>v-first.center[i]))<.005)return spin('ball','x',first.center,first.size[0])}
if(loco==='serpentear'&&q.kind==='sph'&&p[2]<.5)return {type:'segment',maxShift:Math.min(.024,q.size[0]*.20),phase:p[2]*9};
if(/^c_peixe_/.test(id)&&q.kind==='rbox'&&p[2]<-.45)return swing('tail','y',[0,p[1],p[2]+q.size[2]],.34);
if(loco==='salto'&&springTop>0&&q.center)return {type:'spring',maxShift:.16*clamp(p[1],0,springTop)};
return {type:'static'}}
function validateHierarchy(model){
const groups=model.groups||{},owns=(id)=>Object.prototype.hasOwnProperty.call(groups,id),seen=new Set();
for(const p of model.parts){if(p.group!=null){if(!owns(p.group))throw Error('Grupo ausente: '+p.group);seen.add(p.group)}}
for(const [id,g] of Object.entries(groups)){if(!seen.has(id))throw Error('Grupo sem peças: '+id);if(!Array.isArray(g.pv)||g.pv.length!==3||!g.pv.every(finite))throw Error('Pivô inválido: '+id);
let chain=new Set([id]),parent=g.parent;while(parent){if(!owns(parent))throw Error('Grupo pai ausente: '+parent);if(chain.has(parent))throw Error('Ciclo de articulações: '+parent);chain.add(parent);parent=groups[parent].parent;}}
}
function motorAngle(d,m,gain,phase,time,scale){
if(!d?.pivot)return 0;
if(['wheel','track-roller','base-wheel','ball'].includes(d.type))return (m.distance||0)/Math.max(.001,d.radius*scale);
if(d.type==='rotor')return (finite(m.rotorPhase)?m.rotorPhase:time*18*gain)*d.side;
if(d.type==='wing')return d.max*gain*Math.sin(time*TAU*4)*d.side;
if(d.type==='fin'||d.type==='tail')return d.max*gain*Math.sin(phase)*(d.side||1);
return d.max*gain*Math.sin(phase)*(d.side||1);
}
function prepare(model){validateHierarchy(model);let groups=Object.create(null);for(const [id,g] of Object.entries(model.groups||{})){let radius=0;for(const p of model.parts)if(p.group===id)for(const v of p.mesh.v)radius=Math.max(radius,radial(v,g.pv,'x'));groups[id]={...g,radius:Math.max(.03,radius)}}
let b=bounds(model.parts.flatMap(p=>p.mesh.v)),cx=(b.lo[0]+b.hi[0])/2,cz=(b.lo[2]+b.hi[2])/2;
let springTop=model.locomotion==='salto'?Math.max(0,...model.parts.filter(p=>p.source?.kind==='tor'&&p.source.center[1]<b.lo[1]+(b.hi[1]-b.lo[1])*.55).map(p=>p.source.center[1])):0;
let root=['balanço','flutuar','voo','água'].includes(model.locomotion)||/^c_blocos_/.test(model.id)?{pivot:[cx,b.lo[1],cz],axis:'z',max:model.locomotion==='voo'?.10:.07}:null;
let motors=model.parts.map(p=>classify(model,p,groups,springTop)),groupMotor=Object.fromEntries(Object.keys(groups).map(id=>[id,motors[model.parts.findIndex(p=>p.group===id)]])),lo=Infinity,hi=-Infinity,radius=0;
for(let i=0;i<model.parts.length;i++){let d=motors[i];for(let v of model.parts[i].mesh.v){let y0=v[1],y1=v[1],rad=Math.hypot(v[0]-cx,v[2]-cz),delta=0;if(d.pivot){let r=radial(v,d.pivot,d.axis);if(d.max===Math.PI){if(d.axis==='x'){y0=d.pivot[1]-r;y1=d.pivot[1]+r;rad=Math.hypot(v[0]-cx,Math.abs(d.pivot[2]-cz)+r)}else if(d.axis==='y'){rad=Math.hypot(d.pivot[0]-cx,d.pivot[2]-cz)+r}else{y0=d.pivot[1]-r;y1=d.pivot[1]+r;rad=Math.hypot(Math.abs(d.pivot[0]-cx)+r,v[2]-cz)}}else delta=2*r*Math.sin(d.max/2)}
else if(d.maxShift)delta=d.maxShift;
let ancestor=groups[model.parts[i].group]?.parent;while(ancestor){let pd=groupMotor[ancestor];if(pd?.pivot)delta+=2*(radial(v,pd.pivot,pd.axis)+delta)*Math.sin(Math.min(Math.PI,pd.max)/2);ancestor=groups[ancestor]?.parent;}
if(root){let rootR=Math.hypot(rad+delta,Math.max(Math.abs(y0-root.pivot[1]),Math.abs(y1-root.pivot[1]))+delta);delta+=2*rootR*Math.sin(root.max/2)}
lo=Math.min(lo,y0-delta);hi=Math.max(hi,y1+delta);radius=Math.max(radius,rad+delta)}}
return {model,groups,cx,cz,radius,restHeight:hi-lo,motors,groupMotor,root}}
function pose(rig,m,profile,actor={x:0,y:0,z:0}){let a=m.heading||0,c=Math.cos(a),s=Math.sin(a),gain=clamp(m.gain||0,0,1),phase=(m.distance||0)/Math.max(.12,profile.diameter*.85)*TAU,time=m.time||0,scale=Math.min(profile.height/Math.max(.001,rig.restHeight),profile.diameter*.5/Math.max(.001,rig.radius)),verts=[],minY=Infinity;
for(let i=0;i<rig.model.parts.length;i++){let part=rig.model.parts[i],d=rig.motors[i],angle=motorAngle(d,m,gain,phase,time,scale),shift=0;
if(d.type==='segment')shift=d.maxShift*gain*Math.sin(phase+d.phase);
else if(d.type==='spring')shift=-d.maxShift*gain*(.5-.5*Math.cos(phase));
let tilt=rig.root?rig.root.max*gain*Math.sin(phase):0;
let v=part.mesh.v.map(p=>{let q=angle?rotate(p,d.pivot,d.axis,angle):p;if(shift)q=d.type==='spring'?[q[0],q[1]+shift,q[2]]:[q[0]+shift,q[1],q[2]];let ancestor=rig.groups[part.group]?.parent;while(ancestor){let pd=rig.groupMotor[ancestor];if(pd?.pivot){let pa=motorAngle(pd,m,gain,phase,time,scale);if(pa)q=rotate(q,pd.pivot,pd.axis,pa);}ancestor=rig.groups[ancestor]?.parent;}if(tilt)q=rotate(q,rig.root.pivot,rig.root.axis,tilt);minY=Math.min(minY,q[1]);return q});verts.push(v)}
return verts.map((v,i)=>({part:rig.model.parts[i],vertices:v.map(p=>{let x=(p[0]-rig.cx)*scale,z=(p[2]-rig.cz)*scale;return [actor.x+x*c+z*s,actor.y+(p[1]-minY)*scale,actor.z-x*s+z*c]})}))}
const api={defaults,state,advance,prepare,pose,rotate};if(typeof module==='object'&&module.exports)module.exports=api;else G.XodoBodyRig=api;
})(typeof globalThis==='undefined'?this:globalThis);
