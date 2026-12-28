// Mapa de rotas obtidas da decisão real de evolução, não altera estado de jogador.
// Cenários são testemunhas de possibilidade, não requisitos suficientes nem previsões.
import {FORMAS,ESTAGIOS,DURACAO_MIN,estadoEvolucao} from './xodo.js';
import {INTERESSES} from './evolucoes.js';
function base(id){const f=FORMAS[id];return {forma:id,estagio:f.estagio,minutosEstagio:DURACAO_MIN[f.estagio],horaAtual:8,inicio:{alimentou:true,acariciou:true},n:{peso:50},c:{erros:0,treinos:0,vitorias:0,batalhas:3,carinhos:0,conversas:0,palavras:0},vida:{erros:0,diasCuidados:45,treinos:0,vitorias:0,conversas:0,carinhos:0},gosto:{},gostoE:{},criados:0};}
function cenarios(id){const f=FORMAS[id],r=[],add=(label,mut=()=>{})=>{const x=base(id);mut(x);r.push({label,x});};
 switch(f.estagio){
 case 'ovo':add('Manhã',x=>x.horaAtual=8);add('Tarde',x=>x.horaAtual=15);add('Noite',x=>x.horaAtual=22);add('6 carinhos na cápsula',x=>x.c.carinhos=6);break;
 case 'bebe':add('Até 2 erros',x=>x.c.erros=2);add('Mais de 2 erros',x=>x.c.erros=3);break;
 case 'crianca':add('Predomínio de carinho',x=>x.c.carinhos=100);add('Predomínio de treino',x=>x.c.treinos=100);add('Predomínio de conversa',x=>x.c.conversas=100);for(const k of INTERESSES)add('Predomínio: '+k,x=>x.gostoE[k]=100);break;
 case 'jovem':add('Poucos erros',x=>x.c.erros=0);add('Mais de 3 erros',x=>x.c.erros=4);add('Vitórias em batalha',x=>{x.c.batalhas=5;x.c.vitorias=4;});add('40 palavras',x=>x.c.palavras=40);break;
 case 'adulto':add('Treinos e vitórias',x=>{x.vida.treinos=100;x.vida.vitorias=100;});add('Conversas',x=>x.vida.conversas=100);add('Carinhos',x=>x.vida.carinhos=100);for(const k of INTERESSES)add('Experiência: '+k,x=>x.gosto[k]=100);add('Criações',x=>x.criados=100);break;
 case 'mestre':add('45 dias de cuidado, até 10 erros');add('8 interesses com experiência ≥ 20',x=>{for(const k of INTERESSES.slice(0,8))x.gosto[k]=20;});add('5 criações',x=>x.criados=5);add('Sono ≥ 60',x=>x.gosto.sono=60);add('Música ≥ 60 e 200 carinhos',x=>{x.gosto.musica=60;x.vida.carinhos=200;});break;
 }return r;
}
export function mapaEvolucao(){const nodes=Object.entries(FORMAS).map(([id,f])=>({id,nome:f.nome,estagio:f.estagio})),edges=[],witnesses=[];for(const n of nodes){const seen=new Map();for(const {label,x} of cenarios(n.id)){const d=estadoEvolucao(x);if(!d.ok)continue;const key=d.forma;if(!seen.has(key)){const e={de:n.id,para:key,exemplos:[]};seen.set(key,e);edges.push(e);}seen.get(key).exemplos.push(label);witnesses.push({de:n.id,para:key,x});}}return {nodes,edges,witnesses};}
export function montarMapaEvolucao(p,X){
 const d=document.createElement('details');d.className='mapa-evol-v6';const s=document.createElement('summary');s.textContent='Fluxograma de formas (revela possibilidades)';d.append(s);p.append(d);
 d.addEventListener('toggle',()=>{if(!d.open||d.dataset.loaded)return;d.dataset.loaded='1';const {nodes,edges}=mapaEvolucao(),el=(tag,t)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;return e;};
 d.append(el('p','Rotas confirmadas pela regra de evolução em cenários de teste. Exemplos de experiência não garantem a evolução; tempo e demais exigências continuam válidos.'));
 const sel=el('select');sel.setAttribute('aria-label','Forma de origem');for(const n of nodes){const opt=el('option',n.nome+' · '+n.estagio);opt.value=n.id;sel.append(opt);}sel.value=X.forma;d.append(sel);
 const box=el('div');box.className='mapa-evol-rotas';d.append(box);
 function render(){box.replaceChildren();const n=nodes.find(n=>n.id===sel.value),ee=edges.filter(e=>e.de===n.id);const origem=el('div',n.nome+' · '+n.estagio);origem.className='mapa-evol-origem';box.append(origem);if(!ee.length){box.append(el('p','Sem próxima forma nesta árvore.'));return;}for(const e of ee){const dest=nodes.find(n=>n.id===e.para),row=el('div');row.className='mapa-evol-ramo';row.append(el('span','↓'),el('strong',dest.nome+' · '+dest.estagio),el('small',e.exemplos.join(' / ')));box.append(row);}}
 sel.onchange=render;render();d.append(el('small',nodes.length+' formas · '+edges.length+' transições observadas. Catálogo corporal de 197 modelos é uma dimensão distinta.'));
 });
}
