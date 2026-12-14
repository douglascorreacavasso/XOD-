// Interface de trabalho M001: a própria cena Three.js, sem trocar o motor ou o save.
import * as M from './m001_v5.js';
export function criarEstacao({THREE,escala,cena,renderer,camera,controles,estado,visita,disponivel,irAte,registrar,atualizar,salvar}){
 let q=null;
 const root=document.querySelector('#cena'), btn=document.createElement('button');
 btn.className='btn m001-entrar';btn.textContent='Trabalhar nas esteiras';btn.hidden=true;root.append(btn);
 btn.onclick=()=>{if(disponivel()&&!q)irAte(M.posto.map(x=>x*escala),abrir)};
 function abrir(){
  if(q||!disponivel())return;
  const owner=estado(),group=visita().grupo,el=document.createElement('section');el.className='m001-trabalho';
  el.setAttribute('aria-label','Estação de classificação M001');
  el.innerHTML='<header><div><b>Estação de classificação</b><small>M001 · trabalho gratuito</small></div><span data-saldo></span><button class="btn s" data-sair>Voltar ao mundo ×</button></header><div class="m001-instrucao"><span data-msg></span><label><input type="checkbox" data-coop> Cooperar com XODÓ</label><div data-opcoes></div><small data-resultado aria-live="polite"></small></div>';
  root.append(el);
  const cubes=M.ESTEIRAS.map(()=>{const o=new THREE.Mesh(new THREE.BoxGeometry(21,21,21),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65}));group.add(o);return o});
  const [cx,cz]=M.local(13.8,49.1).map(x=>x*escala);
  const s={el,owner,group,cubes,oldCam:camera.position.clone(),oldTarget:controles.target.clone(),enabled:controles.enabled,pointer:renderer.domElement.style.pointerEvents,cam:new THREE.Vector3(cx,510,cz-265),target:new THREE.Vector3(cx,42,cz),flight:null,coop:false};
  q=s;document.body.classList.add('m001-em-trabalho');controles.enabled=false;renderer.domElement.style.pointerEvents='none';btn.hidden=true;
  el.querySelector('[data-sair]').onclick=fechar;
  el.querySelector('[data-coop]').onchange=e=>{if(!s.flight)s.coop=e.target.checked};
  for(const [i,n] of M.NOMES.entries()){
   const b=document.createElement('button');b.className='btn';b.textContent=n;b.style.borderColor=M.CORES[i];
   b.onclick=()=>{if(q!==s||s.flight||!disponivel()||estado()!==s.owner||s.owner.n.energia<1)return;const e=M.estadoTrabalho(s.owner);if(e.round>=1000000)return;s.flight={at:performance.now(),round:e.round,dest:i,robo:s.coop?M.escolhaRobo(e,M.corPeca(e.round,1)):-1,coop:s.coop};};
   el.querySelector('[data-opcoes]').append(b)
  }
 }
 function fechar(){
  if(!q)return;const s=q;q=null;s.el.remove();document.body.classList.remove('m001-em-trabalho');
  for(const o of s.cubes){s.group.remove(o);o.geometry.dispose();o.material.dispose()}
  camera.position.copy(s.oldCam);controles.target.copy(s.oldTarget);controles.enabled=s.enabled;renderer.domElement.style.pointerEvents=s.pointer;controles.update();btn.hidden=!disponivel();
 }
 function passo(agora,dt){
  btn.hidden=!!q||!disponivel();if(!q)return false;
  const s=q,x=estado();if(!disponivel()||x!==s.owner||visita().grupo!==s.group){fechar();return false}
  const e=M.estadoTrabalho(x),f=s.flight,t=f?Math.max(0,Math.min(1,(agora-f.at)/1400)):0,coop=f?f.coop:s.coop;
  for(const [l,o] of s.cubes.entries()){
   const color=M.corPeca(e.round,l),dest=f?(l?f.robo:f.dest):-1;let a=M.ESTEIRAS[l],b=53.8-7.3*Math.min(1,t/.58);
   if(dest>=0&&t>.58){const u=(t-.58)/.42;a+=(.72-dest*.72)*u;b=46.5-1.25*u}
   const [px,pz]=M.local(a,b);o.position.set(px*escala,1.45*escala,pz*escala);o.material.color.set(M.CORES[color]);o.visible=!l||coop&&!(dest<0&&f&&t>.58)
  }
  s.el.querySelector('[data-saldo]').textContent='X$ '+x.economia.moedas+' · Energia '+Math.round(x.n.energia)+'%';
  s.el.querySelector('[data-msg]').textContent=f?'Bloco em movimento…':'Separe pela cor. XODÓ '+(coop?'tenta classificar pelo que observou.':'observa suas demonstrações.');
  s.el.querySelectorAll('[data-opcoes] button,[data-coop]').forEach(b=>b.disabled=!!f||x.n.energia<1);
  if(f&&t===1){s.flight=null;const r=M.concluirRodada(x,f.round,f.dest,f.coop);s.el.querySelector('[data-resultado]').textContent=r.ok?(r.acerto?'Classificação correta · +'+r.ganho+' X$':'Caixa incorreta · sem pagamento'):'Rodada cancelada, sem pagamento.';if(r.ok){registrar('M001 rodada '+f.round+': '+(r.acerto?'acerto':'erro')+' · '+r.ganho+' moedas');salvar();atualizar()}}
  const fov=1.25*Math.max(1,1.2/Math.max(.35,camera.aspect||1));const cam=s.cam.clone().sub(s.target).multiplyScalar(fov).add(s.target);camera.position.lerp(cam,Math.min(1,dt*4));controles.target.lerp(s.target,Math.min(1,dt*4));return true;
 }
 return {passo,fechar,get ativa(){return !!q}};
}
export function renderArvore({X,n,limites,aba,irPara}){
 const ovo=X.estagio==='ovo',key=ovo?'ovo':String(n);let el=document.querySelector('#arvoreV5');
 if(!el){el=document.createElement('nav');el.id='arvoreV5';el.setAttribute('aria-label','Árvore de ferramentas');document.querySelector('#lateral').prepend(el)}
 el.hidden=ovo;if(el.dataset.key===key)return;el.dataset.key=key;
 const antes=new Set([...el.querySelectorAll('details[open]')].map(d=>d.dataset.nome));el.replaceChildren();if(ovo)return;
 const h=document.createElement('h3');h.textContent='Árvore de ferramentas · nível '+n;el.append(h);
 for(const f of M.arvoreFerramentas(n,limites)){const d=document.createElement('details');d.dataset.nome=f.nome;d.open=antes.has(f.nome)||f.ids.includes(aba);const s=document.createElement('summary');s.textContent=f.nome+' · '+f.ids.length;d.append(s);
  for(const id of f.ids){const origem=document.querySelector('#fita [data-aba="'+id+'"]');if(!origem)continue;const b=document.createElement('button');b.className='btn s';b.textContent=origem.textContent;b.onclick=()=>irPara(id);d.append(b)}el.append(d)}
}

export function adicionarCatalogo(p,tipo,n=0){
 const d=document.createElement('details');d.className='ed63-catalogo';const h=document.createElement('summary');h.textContent=tipo==='mundos'?'Catálogo de 413 mundos (Documento Mestre)':'Árvore de 121 marcos · 0 a 120';d.append(h);p.append(d);
 d.addEventListener('toggle',async()=>{if(!d.open||d.dataset.loaded)return;d.dataset.loaded='1';
 const msg=document.createElement('p');msg.className='dica';msg.textContent='Carregando referência…';d.append(msg);
 try{const {MARCOS,MUNDOS_DOCUMENTADOS}=await import('./catalogo_ed63.js');if(!d.isConnected)return;
 msg.textContent=tipo==='mundos'?'M001 tem trecho jogável. As demais fichas são propostas documentais, não novos mundos executáveis.':'Marcos de teste documentados; não concedem XP nem mudam o corpo ou o save.';
 const busca=document.createElement('input');busca.type='search';busca.placeholder=tipo==='mundos'?'Buscar por mundo, ID ou objetivo':'Buscar por nível, grupo ou competência';busca.setAttribute('aria-label',busca.placeholder);d.append(busca);
 const lista=document.createElement('div'),nav=document.createElement('div'),prev=document.createElement('button'),next=document.createElement('button'),num=document.createElement('span');prev.className=next.className='btn s';prev.textContent='Anterior';next.textContent='Próximo';nav.append(prev,num,next);d.append(lista,nav);
 let pag=0;const rows=tipo==='mundos'?MUNDOS_DOCUMENTADOS:MARCOS;
 function render(){const t=busca.value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');const f=rows.filter(r=>Object.values(r).join(' ').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(t));const max=Math.max(0,Math.ceil(f.length/24)-1);pag=Math.min(pag,max);lista.replaceChildren();for(const r of f.slice(pag*24,pag*24+24)){let card=document.createElement('details'),title=document.createElement('summary'),info=document.createElement('p');title.textContent=tipo==='mundos'?r.id+' · '+r.nome:r.n+' · '+r.label;info.textContent=tipo==='mundos'?r.family+' · '+r.descricao+' (p. '+r.page+')':r.group+' · '+(r.n<=n?'marco de referência até o nível atual (não homologado)':'marco futuro')+' · p. '+r.page;card.append(title,info);lista.append(card)}num.textContent=f.length+' resultados · '+(pag+1)+'/'+(max+1);prev.disabled=pag===0;next.disabled=pag>=max}
 busca.oninput=()=>{pag=0;render()};prev.onclick=()=>{pag--;render()};next.onclick=()=>{pag++;render()};render()
 }catch(e){delete d.dataset.loaded;msg.textContent='Não foi possível carregar a referência: '+e.message}
 })
}
