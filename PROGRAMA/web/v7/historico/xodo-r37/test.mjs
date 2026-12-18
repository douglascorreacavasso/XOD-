import {test} from 'node:test';import assert from 'node:assert/strict';import {envelope,verify,exportBackup,importBackup} from './save.mjs';
test('round trip',async()=>{const s={nome:'Xodó',moedas:150,corpos:[1,2]};assert.deepEqual(await importBackup(await exportBackup(s)),s)});
test('corruption',async()=>{const r=await envelope({moedas:150});r.payload='{"moedas":999}';await assert.rejects(verify(r));});
test('version',async()=>{const r=await envelope({});r.schemaVersion=2;await assert.rejects(verify(r));});
test('revision',async()=>{const r=await envelope({});r.revision=-1;await assert.rejects(verify(r));});
