// interacao.js — mexer no quartinho do XODÓ: passar o mouse mostra o nome, clicar usa, a mãozinha pega e solta, a vassoura limpa.
// Funciona com mouse e com dedo (eventos de ponteiro). Escrito pelo Claude em 01/12/2026 (infraestrutura), a pedido do doug.
import * as THREE from 'three';
import { SALA } from './quarto.js';
import { permiteManipular } from './interacao_regras_v6.js';

export const MODOS = { tocar: { icone: '👆', nome: 'Tocar', dica: 'Clique nos objetos para usar; passe o mouse para ver o nome.' },
  mao: { icone: '✋', nome: 'Agarrar', dica: 'Segure o Xodó ou um objeto e solte onde quiser. Um lançamento forte pode quebrar um móvel ou manchar a parede.' },
  vassoura: { icone: '🧹', nome: 'Limpar', dica: 'Clique ou passe por cima da sujeira para limpar.' },
  martelo: { icone: '🔨', nome: 'Consertar', dica: 'Clique em um objeto quebrado para consertá-lo.' } };

export function criarInteracao(deps) {
  const { aoApontar, renderer, camera, controles, quarto, pet, pos, dica, aoUsar, aoSujeira, aoPetToque, aoPetDuplo, aoSoltarPet, aoSoltarObjeto, aoNomear, aoConsertar, aoImpactoPet, aoImpactoObjeto } = deps;
  const el = renderer.domElement; el.style.touchAction = 'none';
  const ray = new THREE.Raycaster(), p = new THREE.Vector2(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ponto = new THREE.Vector3();
  const est = { modo: 'tocar', segurando: null, selecionado:null, elevacao: 0, queda: null, voos: [], sobre: null, movimento:null };
  const podeManipular=()=>permiteManipular({fora:!!quarto.oculto,...(deps.restricoes?.()||{})});
  function cancelarManipulacao(){const id=est.movimento?.pointerId;if(id!=null&&el.hasPointerCapture?.(id))el.releasePointerCapture(id);if(secundario&&el.hasPointerCapture?.(secundario.id))el.releasePointerCapture(secundario.id);secundario=null;est.segurando=null;est.selecionado=null;est.movimento=null;est.queda=null;est.elevacao=0;ini=null;controles.enabled=true;}
  let apontarT=0,apontarXZ=null,ini = null,toquePetT=0,toquePetTimer=0,secundario=null,ultimoCarinho=null,carinhoDist=0;

  const alvos = () => { const l = quarto.oculto ? [] : [...quarto.objs.values()].filter(o=>o.grupo.visible&&!o.quebrado).map(o => o.grupo); if (!quarto.oculto) l.push(...quarto.sujeiras); const m = pet(); if (m) l.push(m); return l; };
  function achar(ev) {
    const r = el.getBoundingClientRect(); p.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(p, camera);
    const hits = ray.intersectObjects(alvos(), true);
    for (const h of hits) { let o = h.object; while (o) { if (o === pet()) return { tipo: 'pet', o }; if (o.userData && o.userData.sujeira) return { tipo: 'sujeira', o }; if (o.userData && o.userData.objId) return { tipo: 'objeto', o, id: o.userData.objId }; o = o.parent; } }
    return null;
  }
  const noPlano = (ev, y) => { const r = el.getBoundingClientRect(); p.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(p, camera); plano.constant = -y; return ray.ray.intersectPlane(plano, ponto) ? ponto : null; };
  const preso = (x, z) => ({ x: Math.max(SALA.xmin, Math.min(SALA.xmax, x)), z: Math.max(SALA.zmin, Math.min(SALA.zmax, z)) });
  const baseDe=o=>o.grupo.position.y+(o.baseLocal||0), topoDe=o=>baseDe(o)+(o.altura||60);
  function apoioEm(mov,x,z,baseAtual=1e9) { let apoio=0; for(const o of quarto.objs.values()){if(o.id===mov.id||!o.grupo.visible||o.quebrado||o.id==='janela')continue;const alcance=Math.max(12,o.raio*.78-Math.min(mov.raio*.25,22));if(Math.hypot(o.x-x,o.z-z)>alcance)continue;const topo=topoDe(o);if(topo<=baseAtual+28&&topo>apoio)apoio=topo;}return apoio; }
  function solido(x, z, raio, ignorar, base=0, altura=80) {
    let px=x,pz=z;
    for(let volta=0;volta<3;volta++) for(const o of quarto.objs.values()) {
      if(o.id===ignorar||o.id==='janela'||o.id==='espelho'||!o.grupo.visible||o.quebrado) continue;
      if(base>=topoDe(o)-2||base+altura<=baseDe(o)+2)continue;
      const dx=px-o.x,dz=pz-o.z,d=Math.hypot(dx,dz),min=Math.max(12,raio)+Math.max(12,o.raio*.72);
      if(d<min){ const ux=d>0.01?dx/d:1,uz=d>0.01?dz/d:0; px=o.x+ux*min; pz=o.z+uz*min; }
    }
    // O corpo do XODÓ também é sólido para qualquer objeto arrastado ou lançado.
    // Sem isso, sprites de comida podiam atravessar o ovo/corpo mesmo respeitando os móveis.
    if(ignorar){const petBase=est.elevacao,petAltura=72;if(base<petBase+petAltura&&base+altura>petBase){const dx=px-pos.x,dz=pz-pos.y,d=Math.hypot(dx,dz),min=Math.max(12,raio)+34;if(d<min){const ux=d>.01?dx/d:1,uz=d>.01?dz/d:0;px=pos.x+ux*min;pz=pos.y+uz*min;}}}
    return preso(px,pz);
  }

  function mostrarDica(ev, a) {
    if (!a) { dica.style.display = 'none'; est.sobre = null; el.style.cursor = est.modo === 'mao' ? 'grab' : 'default'; return; }
    let nome = '', desc = '';
    if (a.tipo === 'pet') { nome = aoNomear('pet').nome; desc = aoNomear('pet').desc; }
    else if (a.tipo === 'sujeira') { nome = 'Sujeira'; desc = 'O Xodó fez isso. Clique (vassoura ou dedo) ou arraste até a lixeira.'; }
    else { const o = quarto.objs.get(a.id); nome = o.nome; desc = `${o.desc}<br><b>Integridade ${Math.round(o.durabilidade ?? 100)}%</b>`; }
    const r = el.getBoundingClientRect(); dica.innerHTML = `<b>${nome}</b><br><span>${desc}</span>`; dica.style.display = 'block';
    dica.style.left = Math.min(r.width - 230, Math.max(6, ev.clientX - r.left + 14)) + 'px'; dica.style.top = Math.max(6, ev.clientY - r.top + 14) + 'px';
    est.sobre = a; el.style.cursor = est.modo === 'mao' && (a.tipo === 'pet' || (a.tipo === 'sujeira') || (a.tipo === 'objeto' && quarto.objs.get(a.id).movel)) ? 'grab' : 'pointer';
  }

  el.addEventListener('pointermove', ev => {
    if(secundario&&ev.pointerId===secundario.id){const dx=ev.clientX-secundario.x;secundario.x=ev.clientX;moverLado(dx);return;}
    if (est.segurando) { if(!podeManipular()){cancelarManipulacao();return;}arrastar(ev); return; }
    const a = achar(ev); if (ev.pointerType !== 'touch') mostrarDica(ev, a);
    if(est.modo==='tocar'&&a?.tipo==='pet'){el.style.cursor='grab';if(ultimoCarinho){carinhoDist+=Math.hypot(ev.clientX-ultimoCarinho.x,ev.clientY-ultimoCarinho.y);if(carinhoDist>=90){carinhoDist=0;aoPetToque();}}ultimoCarinho={x:ev.clientX,y:ev.clientY};}else{ultimoCarinho=null;carinhoDist=0;}
    if (est.modo === 'vassoura' && ev.buttons && a && a.tipo === 'sujeira') aoSujeira(a.o);
  });
  el.addEventListener('pointerleave', () => { if (!est.segurando) dica.style.display = 'none'; });
  el.addEventListener('pointerdown', ev => {
    if(est.segurando&&ev.pointerType==='touch'&&ev.pointerId!==est.movimento?.pointerId){secundario={id:ev.pointerId,x:ev.clientX};el.setPointerCapture(ev.pointerId);return;}
    const a = achar(ev); ini = { x: ev.clientX, y: ev.clientY, t: performance.now(), a };
    if (!a) return;
    if (est.modo === 'mao' && podeManipular() && (a.tipo === 'pet' || a.tipo === 'sujeira' || (a.tipo === 'objeto' && quarto.objs.get(a.id).movel))) {
      const info=a.tipo==='objeto'?quarto.objs.get(a.id):null;if(info)est.voos=est.voos.filter(f=>f.o!==info);est.selecionado=a;est.segurando = a; est.movimento={pointerId:ev.pointerId,pointerType:ev.pointerType,x:ev.clientX,y:ev.clientY,t:performance.now(),ultimoMov:performance.now(),vx:0,vy:0,inicioX:ev.clientX,inicioY:ev.clientY,inicioPX:info?.x??pos.x,inicioPZ:info?.z??pos.y,baseGrupo:info?.grupo.position.y||0,baseObjeto:info?baseDe(info):est.elevacao,total:0}; controles.enabled = false; el.setPointerCapture(ev.pointerId); el.style.cursor = 'grabbing'; dica.style.display = 'none';
      if (a.tipo === 'pet') est.queda = null;
    } else if (est.modo === 'vassoura' && a.tipo === 'sujeira') { aoSujeira(a.o); ini.a = null; }
    else if (a.tipo !== 'pet' || est.modo !== 'tocar') { /* deixa a câmera girar se for fundo */ }
  });
  function arrastar(ev) {
    const s = est.segurando,mh=est.movimento,o=s.tipo==='objeto'?quarto.objs.get(s.id):null,dy=mh.inicioY-ev.clientY,vertical=Math.sign(dy)*Math.max(0,Math.abs(dy)-8)*.48,baseLivre=Math.max(0,Math.min(300,mh.baseObjeto+vertical));
    const agora=performance.now(),dt=Math.max(16,agora-mh.t),dxPasso=ev.clientX-mh.x,dyPasso=ev.clientY-mh.y;mh.vx=dxPasso/dt*18;mh.vy=dyPasso/dt*18;mh.total=Math.max(mh.total,Math.hypot(ev.clientX-mh.inicioX,ev.clientY-mh.inicioY));if(Math.hypot(dxPasso,dyPasso)>1)mh.ultimoMov=agora;mh.x=ev.clientX;mh.y=ev.clientY;mh.t=agora;
    const direita=new THREE.Vector3();camera.getWorldDirection(direita);direita.set(-direita.z,0,direita.x).normalize();const lado=mh.pointerType==='touch'?0:(ev.clientX-mh.inicioX)*1.05,nx=mh.inicioPX+direita.x*lado,nz=mh.inicioPZ+direita.z*lado;
    const c = s.tipo==='pet' ? solido(nx,nz,34,null,baseLivre,70) : s.tipo==='objeto' ? solido(nx,nz,o?.raio*.72||30,s.id,baseLivre,o?.altura||40) : preso(nx,nz);
    if (s.tipo === 'pet') { pos.set(c.x, c.z); est.elevacao = baseLivre; }
    else if (s.tipo === 'sujeira') { s.o.position.set(c.x,Math.max(0,baseLivre),c.z); }
    else { o.x = c.x; o.z = c.z; o.grupo.position.set(c.x,baseLivre-(o.baseLocal||0),c.z); }
  }
  function moverLado(delta){const s=est.segurando;if(!s)return;const frente=new THREE.Vector3();camera.getWorldDirection(frente);frente.y=0;frente.normalize();const direita=new THREE.Vector3(-frente.z,0,frente.x),dx=direita.x*delta,dz=direita.z*delta;if(s.tipo==='pet'){const c=solido(pos.x+dx,pos.y+dz,34,null,est.elevacao,70);pos.set(c.x,c.z);}else if(s.tipo==='objeto'){const o=quarto.objs.get(s.id);if(o){const c=solido(o.x+dx,o.z+dz,o.raio*.72,o.id,baseDe(o),o.altura);o.x=c.x;o.z=c.z;o.grupo.position.x=c.x;o.grupo.position.z=c.z;}}}
  function soltar(ev) {
    const s = est.segurando; if (!s) return; est.segurando = null; controles.enabled = est.modo !== 'mao'; el.style.cursor = est.modo === 'mao' ? 'grab' : 'default';
    const mv=est.movimento||{vx:0,vy:0,total:0,ultimoMov:0};const gestoRapido=performance.now()-mv.ultimoMov<90&&mv.total>42; est.movimento=null;
    if (s.tipo === 'pet') { est.queda = { y:Math.max(0,est.elevacao),v:gestoRapido?-mv.vy*8:0,vx:0,vz:0,impactos:0,danoAplicado:false,alturaInicial:Math.max(0,est.elevacao) }; aoSoltarPet(zonaEm(pos.x, pos.y, null), est.elevacao); }
    else if (s.tipo === 'sujeira') { const z = zonaEm(s.o.position.x, s.o.position.z, null); s.o.position.y = 0; aoSoltarObjeto('sujeira', z, s.o); }
    else { const o = quarto.objs.get(s.id); est.voos=est.voos.filter(f=>f.o!==o);est.voos.push({o,y:o.grupo.position.y,vy:gestoRapido?-mv.vy*12:0,vx:gestoRapido?mv.vx*12:0,vz:0}); aoSoltarObjeto(s.id, zonaEm(o.x, o.z, s.id), o); }
  }
  function zonaEm(x, z, ignorar) {
    let melhor = null, md = 1e9;
    for (const o of quarto.objs.values()) { if (o.id === ignorar || o.id === 'janela' || o.id === 'espelho') continue; const d = Math.hypot(o.x - x, o.z - z); if (d < o.raio && d < md) { md = d; melhor = o.id; } }
    return melhor;
  }
  el.addEventListener('pointerup', ev => {
    if(secundario&&ev.pointerId===secundario.id){secundario=null;return;}
    if (est.segurando) { soltar(ev); ini = null; return; }
    if (!ini) return; const mov = Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y), dur = performance.now() - ini.t;
    if (mov < 8 && dur < 600 && ini.a) {
      const a = ini.a;
      if (a.tipo === 'sujeira') aoSujeira(a.o);
      else if (a.tipo === 'objeto' && est.modo === 'tocar') { if (ev.pointerType === 'touch') mostrarDica(ev, a); aoUsar(a.id); }
      else if (a.tipo === 'objeto' && est.modo === 'martelo') aoConsertar?.(a.id);
      else if (a.tipo === 'pet' && est.modo === 'tocar'){const agora=performance.now();if(agora-toquePetT<360){clearTimeout(toquePetTimer);toquePetT=0;aoPetDuplo?.();}else{toquePetT=agora;toquePetTimer=setTimeout(()=>{aoPetToque();toquePetT=0;},360);}}
    }
    // Livro Mestre 5.2: um toque no chão chama a atenção; dois toques no mesmo lugar = "vá até ali".
    // Ele pode aceitar, hesitar, recusar ou não entender (quem decide é o app, pelas necessidades e memória dele).
    else if (mov < 8 && dur < 600 && !ini.a && est.modo === 'tocar' && aoApontar) {
      const pt = noPlano(ev, 0);
      if (pt) { const agora = performance.now(), perto = apontarXZ && Math.hypot(pt.x - apontarXZ.x, pt.z - apontarXZ.z) < 60;
        const duplo = agora - apontarT < 420 && perto; apontarT = duplo ? 0 : agora; apontarXZ = { x: pt.x, z: pt.z }; aoApontar(pt.x, pt.z, duplo); }
    }
    ini = null;
  });
  el.addEventListener('pointercancel', ev => { if(secundario&&ev.pointerId===secundario.id){secundario=null;return;}if (est.segurando) soltar(ev); });
  el.addEventListener('wheel',ev=>{if(!est.segurando)return;ev.preventDefault();const frente=new THREE.Vector3();camera.getWorldDirection(frente);frente.y=0;frente.normalize();const passo=-Math.sign(ev.deltaY)*18,s=est.segurando;if(s.tipo==='pet'){const c=solido(pos.x+frente.x*passo,pos.y+frente.z*passo,34,null,est.elevacao,70);pos.set(c.x,c.z);}else if(s.tipo==='objeto'){const o=quarto.objs.get(s.id);if(o){const c=solido(o.x+frente.x*passo,o.z+frente.z*passo,o.raio*.72,o.id,baseDe(o),o.altura);o.x=c.x;o.z=c.z;o.grupo.position.x=c.x;o.grupo.position.z=c.z;}}},{passive:false});

  // queda depois de soltar: gravidade e quiquinho (chamado todo quadro pelo laço)
  function passo(dt) {
    if (!podeManipular()&&(est.queda||est.segurando||est.elevacao))cancelarManipulacao();
    if (est.queda) { const q = est.queda,antes=q.y; q.v -= 900*dt; q.y += q.v*dt; const nx=pos.x+q.vx*dt,nz=pos.y+q.vz*dt,parede=nx<=SALA.xmin||nx>=SALA.xmax||nz<=SALA.zmin||nz>=SALA.zmax; if(parede){const impacto=Math.hypot(q.vx,q.vz);q.vx*=-.18;q.vz*=-.18;q.impactos++;if(!q.danoAplicado&&impacto>260){q.danoAplicado=true;aoImpactoPet?.(impacto,'parede',q.alturaInicial);}} pos.set(Math.max(SALA.xmin,Math.min(SALA.xmax,nx)),Math.max(SALA.zmin,Math.min(SALA.zmax,nz)));q.vx*=Math.pow(.2,dt);q.vz*=Math.pow(.2,dt);const apoio=apoioEm({id:'__pet',raio:34},pos.x,pos.y,Math.max(antes,q.y));if(q.y<=apoio&&antes>=apoio-2){const impacto=Math.abs(q.v);q.y=apoio;if(!q.danoAplicado){q.danoAplicado=true;aoImpactoPet?.(impacto,apoio?'objeto':'chão',Math.max(0,q.alturaInicial-apoio));}est.queda=null;est.elevacao=apoio;aoSoltarPet.aterrissou&&aoSoltarPet.aterrissou();return;} est.elevacao=q.y; }
    for(const f of [...est.voos]){const o=f.o,baseAntes=f.y+(o.baseLocal||0);f.vy-=900*dt;f.y+=f.vy*dt;let nx=o.x+f.vx*dt,nz=o.z+f.vz*dt,base=f.y+(o.baseLocal||0);const parede=nx<=SALA.xmin||nx>=SALA.xmax||nz<=SALA.zmin||nz>=SALA.zmax;if(parede){aoImpactoObjeto?.(o.id,Math.hypot(f.vx,f.vz),'parede');f.vx*=-.25;f.vz*=-.25;}const c=solido(nx,nz,o.raio*.72,o.id,base,o.altura||40);o.x=c.x;o.z=c.z;f.vx*=Math.pow(.18,dt);f.vz*=Math.pow(.18,dt);const apoio=apoioEm(o,o.x,o.z,Math.max(baseAntes,base));if(base<=apoio&&baseAntes>=apoio-2){const impacto=Math.abs(f.vy);f.y=apoio-(o.baseLocal||0);aoImpactoObjeto?.(o.id,impacto,apoio?'objeto':'chão');if(impacto>150){f.vy=-f.vy*.2;}else{f.vy=0;f.vx=0;f.vz=0;est.voos.splice(est.voos.indexOf(f),1);}}o.grupo.position.set(o.x,f.y,o.z);}
  }
  function nudge(dir){if(!podeManipular())return false;const s=est.selecionado;if(!s)return false;const frente=new THREE.Vector3();camera.getWorldDirection(frente);frente.y=0;frente.normalize();const direita=new THREE.Vector3(-frente.z,0,frente.x),map={frente:[frente.x*18,frente.z*18,0],tras:[-frente.x*18,-frente.z*18,0],esquerda:[-direita.x*18,-direita.z*18,0],direita:[direita.x*18,direita.z*18,0],alto:[0,0,18],baixo:[0,0,-18]},d=map[dir];if(!d)return false;if(s.tipo==='pet'){pos.set(...Object.values(preso(pos.x+d[0],pos.y+d[1])));est.elevacao=Math.max(0,est.elevacao+d[2]);}else if(s.tipo==='objeto'){const o=quarto.objs.get(s.id);if(!o)return false;const base=Math.max(0,baseDe(o)+d[2]),c=solido(o.x+d[0],o.z+d[1],o.raio*.72,o.id,base,o.altura);o.x=c.x;o.z=c.z;o.grupo.position.set(c.x,base-(o.baseLocal||0),c.z);}return true;}
  function modo(m) { est.modo = m; controles.enabled=m!=='mao'||!podeManipular();el.style.cursor = m === 'mao' ? 'grab' : 'default'; }
  return { est, passo, modo, nudge, cancelarManipulacao };
}
