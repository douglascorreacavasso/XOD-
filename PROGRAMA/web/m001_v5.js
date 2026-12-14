// M001 V5: representação paramétrica jogável, baseada nas cotas da maquete aprovada.
// O GLB original detalhado é referência separada. O motor atual usa colisões planas.
export const CORES=['#be4b3e','#cfa93d','#4385b7'];
export const NOMES=['Vermelho','Amarelo','Azul'];
export const ESTEIRAS=[18,9.6];
export const TORAS=[[63.5,25.5,4.6,1.18],[63.5,29,4.6,1.65],[63.5,32.5,4.6,2.3],[63.5,36,4.6,3.65],[63.5,39.5,4.6,5.2],[63.5,43,4.6,7],[63.5,46.5,4.6,9.1],[63.5,50,4.6,11.6],[63.5,53.5,4.6,14.4],[63.5,57,4.6,17.5],[51.7,28,4.1,1.14],[56.1,31.1,3.3,1.65],[51,32.8,3.5,1.8],[47,34.5,3.8,2.8],[42.6,35.6,5.1,4.2],[40.5,40.2,3.6,6],[43,43.7,3.3,8.5],[46.6,44.9,4.2,12]];
export const local=(x,z)=>[x-33,z-30];
export const posto=local(7.4,43.8);
export function coletores(){return ESTEIRAS.flatMap((x,lane)=>CORES.map((color,i)=>({lane,i,color,x:x+.72-i*.72,z:45.25,w:.66,d:.88,y:1.08,h:.42})))}
export function mundoM001(){
 const objects=[];const add=(id,type,x,z,w,h,d,y,color)=>{const [a,b]=local(x,z);objects.push({id,name:id,type,x:a,z:b,w,h,d,y,color,rot:0})};
 add('solo','box',33,30,66,.2,60,-.2,'#77995b');
 add('lago','box',18.3,28.1,34.1,.05,25.6,.001,'#368cab');
 // Rota plana do motor atual: ponte como deck baixo; não declara física vertical homologada.
 add('ponte','box',18,28,3.6,.22,28,.05,'#a78255');
 for(let z=16;z<=40;z+=2)for(const x of [16.4,19.6])add('guarda-'+x+'-'+z,'box',x,z,.15,.8,.15,.2,'#765333');
 for(const [i,x,z,w,d,h] of [[0,1.8,4.1,4,8,8],[1,7.6,11.1,1.8,6.8,10.3],[2,12.3,5.7,1.8,4.8,7.1],[3,16.4,11,2,4.5,8.4],[4,24.8,9.2,3.6,3.5,10.2],[5,30.6,3.8,3.1,3.4,10.6]])add('coluna-'+i,'box',x,z,w,h,d,0,'#848b88');
 add('areia','box',49,12,29,.15,22,0,'#d7ba77');
 for(let i=0;i<12;i++)add('esfera-'+i,'sphere',38+(i%4)*6,5+Math.floor(i/4)*6,1.2+(i%3)*.5,1.2+(i%3)*.5,1.2+(i%3)*.5,.15,CORES[i%3]);
 for(const [i,[x,z,w,h]] of TORAS.entries())add('tora-'+i,'cylinder',x,z,w,h,w,0,'#98704a');
 add('tora-maior','cylinder',53.1,50.4,15.8,17,15.8,0,'#8a623e');
 add('bau-elevado','box',53.1,50.4,2.5,1.6,1.6,17,'#b58b39');
 for(const [i,x,z,h] of [[0,36.7,56,13],[1,36.9,42.7,10],[2,39.5,30.2,9],[3,39,51.2,11],[4,44.4,56.3,12]]){add('tronco-'+i,'cylinder',x,z,1.2,h,1.2,0,'#785239');add('copa-'+i,'sphere',x,z,6,5,6,h-1,'#4e8050')}
 for(const [l,x] of ESTEIRAS.entries()){add('esteira-'+l,'box',x,49.7,2.26,1.08,10.4,0,'#454c50');for(let j=0;j<14;j++)add('rolete-'+l+'-'+j,'box',x,45.5+j*.68,2.2,.05,.13,1.08,'#818d8e');}
 for(const b of coletores()){const {lane,i,x,z,w,d,y,h,color}=b,t=.075,k='caixa-'+lane+'-'+i;add(k+'-base','box',x,z,w,t,d,y,'#303638');add(k+'-esq','box',x-w/2+t/2,z,t,h,d,y,color);add(k+'-dir','box',x+w/2-t/2,z,t,h,d,y,color);for(const sign of [-1,1])add(k+'-parede-'+sign,'box',x,z+sign*(d/2-t/2),w-2*t,h,t,y,color)}
 for(let i=0;i<12;i++)add('estoque-'+i,'box',3+i%4*.8,54+Math.floor(i/4)*.8,.7,.7,.7,0,CORES[i%3]);
 return {id:'M001',name:'Mundo Free M001',area:68,objects,portal:{spawn:{x:0,y:0,z:27}},worldRules:{entryCoins:0},catalogMeta:{objective:'Exploração, trabalho gratuito, experiências e retorno.'}};
}
const inteiro=(v,max=1000000)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
export function estadoTrabalho(x){const e=x.m001Work||{};return {round:inteiro(e.round),acertos:inteiro(e.acertos),erros:inteiro(e.erros),votes:Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>inteiro(e.votes?.[i]?.[j])))}}
export function corPeca(n,lane=0){let x=Math.imul(n+1,0x9e3779b1)^Math.imul(lane+1,0x85ebca6b);x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;return(x>>>0)%3}
export function escolhaRobo(e,c){const v=e.votes[c],m=Math.max(...v);return m>=2&&v.filter(n=>n===m).length===1?v.indexOf(m):-1}
export function concluirRodada(x,round,dest,coop=false){const e=estadoTrabalho(x);if(e.round!==round||round>=1000000||!Number.isInteger(dest)||dest<0||dest>2||!Number.isFinite(x.n?.energia)||x.n.energia<1||!Number.isSafeInteger(x.economia?.moedas)||x.economia.moedas>Number.MAX_SAFE_INTEGER-2)return {ok:false};const cor=corPeca(round),robo=coop?escolhaRobo(e,corPeca(round,1)):-1;const acerto=dest===cor,acertoRobo=robo===corPeca(round,1);const ganho=acerto?(acertoRobo?2:1):0;e.round++;if(acerto){e.acertos++;e.votes[cor][dest]=Math.min(1000000,e.votes[cor][dest]+1)}else e.erros++;x.m001Work=e;x.n.energia=Math.max(0,x.n.energia-1);x.economia.moedas+=ganho;return {ok:true,ganho,acerto,robo}}
export const FAMILIAS=[['Vida',['cuidar','brincar','conversar']],['Casa',['habitat','objetos','roupas']],['Mundos',['mundo','studio']],['Produção',['trabalho']],['Corpo e inteligência',['evolucao','diario']],['Registro',['ajustes','ajuda']]];
export function arvoreFerramentas(n,limites,ovo=false){return FAMILIAS.map(([nome,ids])=>({nome,ids:ovo?ids.filter(id=>id==='cuidar'):ids.filter(id=>n>=(limites[id]||0))})).filter(f=>f.ids.length)}

// Grafo de rotas de solo: verifica segmentos com a mesma colisão do jogo.
export function rotaM001(inicio,fim,escala,ocupado){
 const pts=[inicio,fim,...[[31,50],[29,43],[25,42],[20,42],[14,42],[7.4,42],[31,57],[25,58],[6,46],[32,41]].map(p=>local(...p).map(v=>v*escala))];
 const livre=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/10));for(let k=0;k<=n;k++){let t=k/n;if(ocupado(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false}return true};
 const dist=pts.map(()=>Infinity),prev=pts.map(()=>-1),seen=new Set();dist[0]=0;
 for(let k=0;k<pts.length;k++){let i=-1;for(let j=0;j<pts.length;j++)if(!seen.has(j)&&Number.isFinite(dist[j])&&(i<0||dist[j]<dist[i]))i=j;if(i<0)break;if(i===1)break;seen.add(i);for(let j=1;j<pts.length;j++){if(seen.has(j)||i===j)continue;const d=dist[i]+Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]);if(d<dist[j]&&livre(pts[i],pts[j])){dist[j]=d;prev[j]=i}}}
 if(!Number.isFinite(dist[1]))return null;const caminho=[];for(let i=1;i!==0;i=prev[i])caminho.unshift(pts[i]);return caminho;
}
