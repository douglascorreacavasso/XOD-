// Museu experimental: estações cumulativas. Modelos numéricos didáticos, não física real.
export const MUSEU='M-MUSEU-V6';
const dados=[
 ['formas',1,'Formas','Comparar o percurso de um disco e de um cubo',['Disco','Cubo'],[8,2],'distância (u)', 'cylinder'],
 ['cores',4,'Cores e luz','Comparar a luminosidade sob duas intensidades',['Luz fraca','Luz forte'],[2,8],'luminosidade (u)','sphere'],
 ['objetos',9,'Objetos cotidianos','Comparar retenção de água em dois recipientes',['Com furo','Sem furo'],[1,8],'volume retido (u)','box'],
 ['materiais',13,'Materiais','Comparar deslizamento com o mesmo impulso',['Superfície lisa','Superfície rugosa'],[9,3],'distância (u)','slab'],
 ['mecanismos',16,'Mecanismos','Comparar torque com a mesma força de 2 unidades',['Braço de 1 u','Braço de 4 u'],[2,8],'torque (u)','cylinder'],
 ['maquinas',23,'Máquinas','Comparar deslocamento por volta da roda',['Raio 1 u','Raio 2 u'],[6.28,12.57],'distância (u)','cylinder'],
 ['estrutura',31,'Estruturas desmontáveis','Comparar estabilidade de apoios em uma maquete',['Um apoio','Quatro apoios'],[2,9],'índice didático','box'],
 ['sistemas',47,'Sistemas físicos','Comparar energia cinética de massa 2 em duas velocidades',['Velocidade 1 u','Velocidade 3 u'],[1,9],'energia (u)','sphere'],
 ['hipoteses',63,'Experimentos','Comparar o período relativo de dois pêndulos',['Comprimento 1 u','Comprimento 4 u'],[1,2],'período relativo','cone'],
 ['criacao',79,'Criação','Comparar autonomia de uma máquina com energia 12',['Consumo 2 u/turno','Consumo 3 u/turno'],[6,4],'turnos','hexprism']
];
export const ESTACOES=dados.map(([id,n,nome,pergunta,acoes,medidas,unidade,tipo],i)=>({id,n,nome,pergunta,acoes,medidas,unidade,tipo,x:i%2?-2.6:2.6,z:8-Math.floor(i/2)*4}));
const inteiro=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,1000000):0;
export function estadoMuseu(s){
 const registros={};
 for(const e of ESTACOES){const q=s?.registros?.[e.id];if(!q||typeof q!=='object')continue;
  const ensaios=Array.isArray(q.ensaios)?q.ensaios:[];
  registros[e.id]={ensaios:[inteiro(ensaios[0]),inteiro(ensaios[1])],acertos:inteiro(q.acertos),erros:inteiro(q.erros),concluido:!!q.concluido&&inteiro(ensaios[0])>0&&inteiro(ensaios[1])>0&&inteiro(q.acertos)>0};
 }
 return {registros};
}
export function liberadas(s,n){
 if(!Number.isFinite(n))return [];
 const r=estadoMuseu(s).registros,a=[];
 for(const e of ESTACOES){if(n<e.n)break;a.push(e);if(!r[e.id]?.concluido)break;}
 return a;
}
export function emEstacaoMuseu(e,c){return !!(e&&c?.mundoId===MUSEU&&Array.isArray(c.presentes)&&c.presentes.includes(e.id)&&Number.isFinite(c.x)&&Number.isFinite(c.z)&&Math.hypot(c.x-e.x,c.z-e.z)<=1.1)}
export function experiencia(X,id,acao,contexto){
 const e=liberadas(X.museuV6,contexto?.nivel).find(q=>q.id===id);
 if(!emEstacaoMuseu(e,contexto)||!Number.isInteger(acao)||acao<0||acao>1)return {ok:false,motivo:'ESTACAO_OU_ACAO'};
 if(!Number.isFinite(X.n?.energia)||X.n.energia<1)return {ok:false,motivo:'ENERGIA'};
 const s=estadoMuseu(X.museuV6),q=s.registros[id]||{ensaios:[0,0],acertos:0,erros:0,concluido:false};
 q.ensaios[acao]=Math.min(1000000,q.ensaios[acao]+1);s.registros[id]=q;X.museuV6=s;X.n.energia-=1;
 return {ok:true,medida:e.medidas[acao],unidade:e.unidade};
}
export function inferir(X,id,escolha,contexto){
 const e=liberadas(X.museuV6,contexto?.nivel).find(q=>q.id===id),s=estadoMuseu(X.museuV6),q=s.registros[id];
 if(!emEstacaoMuseu(e,contexto)||!q||q.ensaios.some(n=>n<1)||![0,1].includes(escolha))return {ok:false,motivo:'EXPERIMENTAR_PRIMEIRO'};
 if(!Number.isFinite(X.n?.energia)||X.n.energia<1)return {ok:false,motivo:'ENERGIA'};
 X.n.energia-=1;const acerto=e.medidas[escolha]>e.medidas[1-escolha],novo=acerto&&!q.concluido;
 if(acerto){q.acertos=Math.min(1000000,q.acertos+1);q.concluido=true;}else q.erros=Math.min(1000000,q.erros+1);
 X.museuV6=s;return {ok:true,acerto,novo};
}
export function mundoMuseu(s,n){
 const objetos=[],add=(id,type,x,z,w,h,d,y,color)=>objetos.push({id,name:id,type,x,z,w,h,d,y,color,rot:0});
 add('piso','box',0,0,20,.2,28,-.2,'#415365');
 add('parede-fundo','box',0,-13,19,3,.25,0,'#8296ae');
 const abertas=liberadas(s,n);
 for(const e of abertas){const x=Math.sign(e.x)*5.1;add(e.id+'-base','box',x,e.z,2.2,.8,2,0,'#617e96');add(e.id+'-objeto',e.tipo,x,e.z,1.1,1.25,1.1,.8,'#e1af70');
  // Detalhes visuais acima da base existente, sem bloquear o corredor.
  if(e.n>=16)add(e.id+'-componente','sphere',x+.55,e.z,.45,.45,.45,.8,'#76bcb5');
 }
 return {id:MUSEU,name:'Museu Vivo V6',area:30,objects:objetos,portal:{spawn:{x:0,y:0,z:12}},worldRules:{entryCoins:0,returnFree:true},catalogMeta:{objective:'Observar, experimentar, comparar resultados e formular hipóteses.'},stations:abertas.map(e=>({id:e.id,x:e.x,z:e.z}))};
}
