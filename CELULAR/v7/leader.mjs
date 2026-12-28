// Web Locks elects one writer on the same origin/profile. No unsafe localStorage lease.
export async function acquireLeader(name='xodo-v7-writer'){
  if(!globalThis.navigator?.locks)return {leader:false,reason:'Web Locks indisponível; use modo leitura',release:async()=>{}};
  let unlock, acquired;const gate=new Promise(r=>unlock=r),ready=new Promise(r=>acquired=r);
  const task=navigator.locks.request(name,{mode:'exclusive',ifAvailable:true},async lock=>{
    acquired(Boolean(lock));if(lock)await gate;
  });
  task.catch(()=>acquired(false));
  const leader=await ready;
  return {leader,reason:leader?'':'Outra aba possui o acesso de gravação',release:async()=>{unlock();await task}};
}
