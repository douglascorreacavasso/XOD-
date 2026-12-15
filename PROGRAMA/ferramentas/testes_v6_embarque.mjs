import assert from 'node:assert/strict';import * as M from '../web/mecanismos_v6.js';
for(const subida of [8,18,24]){
 const s=M.iniciarMecanismos(M.mundoMecanismos(),{subida});
 for(let i=0;i<500&&!M.embarcou(s);i++)M.atualizar(s,.025,M.alvoEmbarque(s),1.5);
 assert.ok(M.embarcou(s));assert.equal(M.alvoEmbarque(s),null);
 for(let i=0;i<300;i++)M.atualizar(s,.025,M.alvoEmbarque(s),1.5);
 assert.ok(s.actor.x>1.5&&M.embarcou(s));
 for(const p of [{x:s.actor.x,z:-3},{x:-6,z:-3},{x:-6,z:-1}]){for(let i=0;i<600;i++){if(M.atualizar(s,.025,p,1.5).chegou)break;}assert.ok(Math.hypot(s.actor.x-p.x,s.actor.z-p.z)<.11);}
 assert.ok(s.actor.ground==='piso'&&s.actor.health===100);
}
console.log('V6 embarque e retorno: OK');
