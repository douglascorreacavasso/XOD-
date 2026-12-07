// habitat.js — regras puras do habitat expansível do XODÓ (03/12/2026).
// Infraestrutura escrita a pedido do doug; não é aprendizado autônomo do Nerael.

export const MOVEIS = [
  ['cama_nuvem','Cama-nuvem','🛏️','sono'],['estante','Estante de livros','📚','leitura'],['sofa','Sofá modular','🛋️','sono'],
  ['mesa','Mesa de invenções','🧰','tecnologia'],['cadeira','Cadeira macia','🪑','sono'],['luminaria','Luminária','💡','tecnologia'],
  ['tapete','Tapete desenhado','🟪','arte'],['planta','Jardim interno','🪴','jardim'],['aquario','Aquário','🐠','jardim'],
  ['teclado','Teclado musical','🎹','musica'],['bateria','Bateria musical','🥁','musica'],['cavalete','Cavalete','🎨','arte'],
  ['esteira','Esteira','🏃','esporte'],['rampa','Rampa de treino','🛝','esporte'],['argolas','Argolas','⭕','esporte'],
  ['cozinha','Cozinha compacta','🍳','comida'],['geladeira','Geladeira','🧊','comida'],['mesa_lanche','Mesa de lanche','🍽️','comida'],
  ['banheira','Banheira','🛁','limpeza'],['armario','Armário','🗄️','limpeza'],['lixeira','Lixeira','🗑️','limpeza'],
  ['portal','Portal de mundos','🚪','tecnologia'],['escada','Escada de treino','🪜','esporte'],['estante_saber','Estante do saber','📖','leitura']
].map(([id,nome,emoji,interesse]) => ({id,nome,emoji,interesse}));

const TEMAS = [
  ['jardim suspenso','🌿',['pontes','flores','fontes']],['cidade de brinquedo','🏙️',['ruas','lojas','telhados']],
  ['ilha de pesca','🎣',['lagos','docas','peixes']],['biblioteca labirinto','📚',['livros','escadas','enigmas']],
  ['fábrica de doces','🍬',['esteiras','panelas','doces']],['castelo mecânico','🏰',['engrenagens','pontes','baús']],
  ['mundo de nuvens','☁️',['rampas','nuvens','ventos']],['floresta luminosa','🍄',['cogumelos','trilhas','criaturas']],
  ['laboratório espacial','🪐',['portais','cristais','gravidade']],['backroom pastel','🧩',['salas','passagens','surpresas']]
];
export const MUNDOS = TEMAS.flatMap(([nome,emoji,elementos],t) => Array.from({length:5},(_,v)=>({
  id:`m${t}_${v}`, nome:`${nome} ${v+1}`, emoji, tema:nome, variante:v+1, elementos,
  semente:(t+1)*1009+(v+1)*97, tamanho:2+((t+v)%9), perigo:(t+v)%4, pesca:/pesca|jardim|floresta/.test(nome)
})));

// Catálogo procedural de 400 salas simplificadas. Cada combinação preserva uma
// identidade visual e muda planta, paleta, materiais, móveis e desafios.
const TIPOS_SALA=['quarto','cozinha','estudo','oficina','jardim','brinquedos','treino','biblioteca','música','descanso','aquário','observatório','laboratório','galeria','circuito','piscina','torre','ponte','labirinto','doca'];
const ESTILOS=['pastel','madeira','espacial','mecânico','florestal','aquático','doce','cristal','acolhedor','minimalista','retrô','brinquedo','industrial','mágico','solar','noturno','nuvem','subterrâneo','japonês','colorido'];
export const SALAS = TIPOS_SALA.flatMap((tipo,t)=>ESTILOS.map((estilo,e)=>({id:`sala_${t}_${e}`,nome:`${tipo} ${estilo}`,tipo,estilo,semente:(t+1)*4099+(e+1)*211,largura:2+((t+e)%5),profundidade:2+((t*3+e)%5),elevada:(t+e)%6===0,desafio:(t*7+e)%8,paleta:[(t*37+e*11)%360,(t*19+e*23)%360]})));

export function novoHabitat(){ return {
  versao:1, nivelConstrucao:1, comodos:[{id:'principal',nome:'Quarto principal',x:0,z:0,w:2,h:2,fixo:true}],
  portas:[], moveis:[], inventario:[], quebrados:[], manchas:[],
  livrosDesbloqueados:['pega-pega'], livrosLidos:[], mundoAtual:null, mundosVisitados:[], decoracaoChao:null, avatar:{x:0,z:0}
}; }

const num=(v,a,b,d)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):d;
export function validarHabitat(h){
  const b=novoHabitat(); if(!h||typeof h!=='object') return b;
  const r={...b,...h};
  r.comodos=Array.isArray(h.comodos)?h.comodos.filter(c=>c&&typeof c.id==='string').slice(0,40).map(c=>({id:c.id.slice(0,30),nome:String(c.nome||'Cômodo').slice(0,32),x:num(c.x,-5,5,0),z:num(c.z,-5,5,0),w:num(c.w,.5,10,2),h:num(c.h,.5,10,2),fixo:c.id==='principal'})):b.comodos;
  if(!r.comodos.some(c=>c.id==='principal')) r.comodos.unshift(b.comodos[0]);
  for(const k of ['portas','moveis','quebrados','manchas','livrosDesbloqueados','livrosLidos','mundosVisitados']) r[k]=Array.isArray(h[k])?h[k].slice(0,300):b[k];
  r.inventario=Array.isArray(h.inventario)?h.inventario.filter(id=>MOVEIS.some(m=>m.id===id)).slice(0,200):b.inventario;
  r.nivelConstrucao=Math.max(1,Math.floor(+h.nivelConstrucao||1));
  r.mundoAtual=MUNDOS.some(m=>m.id===h.mundoAtual)?h.mundoAtual:null;
  r.avatar={x:num(h.avatar?.x,-5,5,0),z:num(h.avatar?.z,-5,5,0)};
  r.decoracaoChao=typeof h.decoracaoChao==='string'&&h.decoracaoChao.startsWith('data:image/')?h.decoracaoChao.slice(0,1_500_000):null;
  return r;
}

export function adicionarComodo(h,{nome='Cômodo novo',x=0,z=0,w=2,altura=2}={}){
  h=validarHabitat(h); if(h.comodos.length>=40) return {ok:false,texto:'A planta já chegou ao limite de 40 cômodos.'};
  w=num(w,.5,10,2); altura=num(altura,.5,10,2); x=num(x,-5,5,0); z=num(z,-5,5,0);
  if(Math.abs(x)+w/2>5||Math.abs(z)+altura/2>5) return {ok:false,texto:'Esse cômodo passa da área máxima de construção 10 × 10.'};
  const id='comodo_'+Date.now().toString(36); h.comodos.push({id,nome:String(nome).slice(0,32),x,z,w,h:altura,fixo:false});
  return {ok:true,texto:'Cômodo materializado. Faça uma abertura para conectá-lo.',habitat:h,id};
}
export function removerComodo(h,id,ondeEsta='principal'){
  h=validarHabitat(h); if(id==='principal') return {ok:false,texto:'O quarto principal nunca pode ser apagado.'};
  if(id===ondeEsta) return {ok:false,texto:'O Xodó está nesse cômodo; mova-o antes de apagar.'};
  const n=h.comodos.length; h.comodos=h.comodos.filter(c=>c.id!==id); h.portas=h.portas.filter(p=>p.a!==id&&p.b!==id);
  return {ok:h.comodos.length<n,texto:h.comodos.length<n?'Cômodo removido.':'Cômodo não encontrado.',habitat:h};
}
export function ligarComodos(h,a,b,largura=1){
  h=validarHabitat(h); if(a===b||!h.comodos.some(c=>c.id===a)||!h.comodos.some(c=>c.id===b)) return {ok:false,texto:'Escolha dois cômodos diferentes.'};
  largura=num(largura,.25,4,1); const id=[a,b].sort().join('|'); const antiga=h.portas.find(p=>p.id===id);
  if(antiga) antiga.largura=largura; else h.portas.push({id,a,b,largura});
  return {ok:true,texto:largura<.55?'Abertura estreita: o Xodó só passa quando o corpo couber.':'Abertura conectada.',habitat:h};
}
export function podePassar(largura,tamanhoCorpo){ return num(largura,.1,10,1)>=num(tamanhoCorpo,.1,10,1); }
export function sortearPortal(h,aleatorio=Math.random){ h=validarHabitat(h); const m=MUNDOS[Math.floor(aleatorio()*MUNDOS.length)]; h.mundoAtual=m.id; if(!h.mundosVisitados.includes(m.id)) h.mundosVisitados.push(m.id); return {habitat:h,mundo:m}; }
export function comprarMovel(h,id){ h=validarHabitat(h); const m=MOVEIS.find(q=>q.id===id); if(!m)return{ok:false,texto:'Móvel desconhecido.'}; h.inventario.push(id); return{ok:true,texto:`${m.nome} entrou na biblioteca.`,habitat:h,movel:m}; }
export function colocarMovel(h,id,comodo='principal'){ h=validarHabitat(h); const i=h.inventario.indexOf(id); if(i<0)return{ok:false,texto:'Esse móvel ainda não está na biblioteca.'}; if(!h.comodos.some(c=>c.id===comodo))return{ok:false,texto:'Cômodo não encontrado.'}; h.inventario.splice(i,1); const item={uid:'movel_'+Date.now().toString(36),id,comodo,x:0,z:0,rotacao:0}; h.moveis.push(item); return{ok:true,texto:'Móvel colocado. Arraste-o para organizar.',habitat:h,item}; }
export function quebrar(h,uid,forca){ h=validarHabitat(h); if(forca<.65)return{ok:false,texto:'O impacto foi leve; nada quebrou.'}; if(!h.quebrados.includes(uid))h.quebrados.push(uid); return{ok:true,texto:'Quebrou! Use o martelo para consertar.',habitat:h}; }
export function consertar(h,uid){ h=validarHabitat(h); const n=h.quebrados.length; h.quebrados=h.quebrados.filter(x=>x!==uid); return{ok:h.quebrados.length<n,texto:h.quebrados.length<n?'Consertado com o martelo.':'Não há nada quebrado aqui.',habitat:h}; }
export function sujarParede(h,comodo,tipo='sujeira'){ h=validarHabitat(h); h.manchas.push({id:'mancha_'+Date.now().toString(36),comodo,tipo}); return h; }
export function limparMancha(h,id){ h=validarHabitat(h); h.manchas=h.manchas.filter(m=>m.id!==id); return h; }
