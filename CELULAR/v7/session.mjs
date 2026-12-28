import {openStore,load,save,recover,importBackup,readBackupCode,exportBackup,backupCode} from './save.mjs';
import {acquireLeader} from './leader.mjs';
import {newTravel,validateTravel,dispatch,reconcile,view,ledger} from './travel.mjs';
export async function session(name='xodo-v7-travel',create=()=>newTravel()){
  const lease=await acquireLeader(name+':writer');let db;
  try {
    db=await openStore(name);
    let entry=lease.leader?await recover(db):await load(db);
    if(!entry&&lease.leader){const state=create();if(!validateTravel(state))throw Error('Estado inicial inválido');const r=await save(db,state,0);entry={state,revision:r.revision}}
    if(entry&&!validateTravel(entry.state))throw Error('Save não pertence ao módulo de viagem');
    if(entry&&lease.leader){const next=reconcile(entry.state);if(next!==entry.state){const r=await save(db,next,entry.revision);entry={state:next,revision:r.revision}}}
    let tail=Promise.resolve(),closed=false;
    const queue=fn=>{const p=tail.then(()=>{if(closed)throw Error('Sessão fechada');return fn()});tail=p.catch(()=>{});return p};
    async function update(next){if(!lease.leader)throw Error(lease.reason);if(!entry)throw Error('Sem progresso');if(next===entry.state)return false;
      const r=await save(db,next,entry.revision);entry={state:next,revision:r.revision};return true}
    return {leader:lease.leader,reason:lease.reason,get revision(){return entry?.revision??0},
      read:()=>entry?structuredClone(entry.state):null,status:()=>entry?view(entry.state):null,ledger:()=>entry?ledger(entry.state):null,
      send:cmd=>queue(()=>{if(!entry)throw Error('Sem progresso');return update(dispatch(entry.state,cmd))}),
      reload:()=>queue(async()=>{entry=await load(db);return entry?view(entry.state):null}),
      exportJSON:()=>queue(()=>exportBackup(entry.state,entry.revision)),
      exportCode:()=>queue(()=>backupCode(entry.state,entry.revision)),
      restoreJSON:json=>queue(async()=>update(reconcile(await importBackup(json,validateTravel)))),
      restoreCode:code=>queue(async()=>update(reconcile(await readBackupCode(code,validateTravel)))),
      async close(){await tail;closed=true;db.close();await lease.release()}
    };
  }catch(e){db?.close();await lease.release();throw e}
}
