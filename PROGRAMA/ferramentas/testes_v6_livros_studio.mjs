import assert from 'node:assert/strict';import * as M from '../web/mundo_regras_v6.js';const check=(c,m)=>assert.ok(c,m);
const p={id:'b1',tipo:'box',x:0,y:.3,z:0,w:.42,h:.12,d:.55,rot:0,origem:{knowledge:{bookId:'LIVRO-002',requiresReading:true},rule:{action:'collect',solid:false},availability:{minLevel:7}}};
const p2={...p,id:'b2',x:1},w={id:'W1',pecas:[p,p2]};
for(let i=0;i<100;i++){
 const X={economia:{moedas:0}},m=M.prepararMundo(w,7,X.mundosV6);
 check(M.prepararMundo(w,6,null).livros.length===0,'locked');
 check(!M.recolherLivro(m,p,500,0,12),'distance');check(!M.recolherLivro(m,p,0,0,1000),'height');check(M.recolherLivro(m,p,0,0,12),'contact');
 check(!M.recolherLivro(m,p2,40,0,12),'same identity');
 check(!X.mundosV6,'not committed');const retry=M.prepararMundo(w,7,X.mundosV6);check(retry.livros.length===2,'emergency rollback');
 const r=M.consolidar(X,m);check(r.ok&&r.livros.length===1,'physical return');check(X.economia.moedas===0,'no invented reward');
 check(M.prepararMundo(w,7,X.mundosV6).livros.length===0,'no duplicate');check(M.consolidar(X,m).livros.length===0,'no replay');
 check(M.estadoMundos(JSON.parse(JSON.stringify(X.mundosV6))).livros['LIVRO-002'].peca==='b1','persist');
}
check(M.prepararMundo({id:'W',pecas:[p,{...p}]},100,null).livros.length===0,'duplicate piece ID');
