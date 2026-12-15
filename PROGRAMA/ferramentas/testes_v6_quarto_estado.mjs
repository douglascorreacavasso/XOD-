import assert from 'node:assert/strict';import * as E from '../web/ambiente_v6.js';const check=(c,m)=>assert.ok(c,m);
const s=E.normalizarAmbiente({ativos:['cama','achado_1','comida_colocada_2','objeto_removido'],objetos:{cama:{x:0,y:0,z:0},achado_1:{x:1,y:0,z:0}}});
check(E.visibilidadeMovel({id:'comida_colocada_1',reqNivel:0},0,s),'egg food');
check(!E.visibilidadeMovel({id:'cama',reqNivel:1},0,s),'egg furniture');
check(E.visibilidadeMovel({id:'cama',reqNivel:1},1,s),'existing furniture');
check(!E.visibilidadeMovel({id:'cama',reqNivel:1,quebrado:true},1,s),'broken');
E.limparTransitorios(s,['cama','achado_1','comida_colocada_2']);check(s.ativos.length===1&&s.ativos[0]==='cama'&&Object.keys(s.objetos).length===1,'purge');
const bounds={xmin:-330,xmax:330,zmin:-230,zmax:210},p={x:-290,y:0,z:-250};
check(E.posicaoSalvaValida(p,p,bounds),'wall anchor');
check(!E.posicaoSalvaValida({x:5000,y:0,z:0},p,bounds),'outside');
check(!E.posicaoSalvaValida({x:0,y:1000,z:0},p,bounds),'height');
for(let i=0;i<1000;i++){const id='achado_'+i;check(E.transitorio(id),'temporary');check(E.visibilidadeMovel({id,reqNivel:3},3,s),'visible without ledger');}
