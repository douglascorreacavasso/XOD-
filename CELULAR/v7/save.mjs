const enc = new TextEncoder(), dec = new TextDecoder('utf-8', {fatal:true});
const MAX = 32 * 1024 * 1024;
export class SaveError extends Error { constructor(code, message, cause) { super(message,{cause}); this.name='SaveError'; this.code=code; } }
const fail=(code,msg)=>{throw new SaveError(code,msg)};
const revisionOK=r=>Number.isSafeInteger(r)&&r>=0&&r<Number.MAX_SAFE_INTEGER;
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const validJSON=(v,depth=0)=>{
  if(depth>100)fail('FORMAT','Estado profundo demais');
  if(v===null||typeof v==='string'||typeof v==='boolean')return;
  if(typeof v==='number'&&Number.isFinite(v))return;
  if(Array.isArray(v)){for(let i=0;i<v.length;i++){if(!Object.hasOwn(v,i))fail('FORMAT','Array esparso');validJSON(v[i],depth+1)}return}
  if(v&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null)){for(const k of Object.keys(v)){if(['__proto__','constructor','prototype'].includes(k))fail('FORMAT','Chave insegura');validJSON(v[k],depth+1)}return}
  fail('FORMAT','Estado deve conter apenas valores JSON');
};
export async function envelope(state,revision=0){
  if(!revisionOK(revision))fail('FORMAT','Revisão inválida');
  validJSON(state);
  const payload=JSON.stringify(state);
  if(enc.encode(payload).length>MAX)fail('SIZE','Save excede 32 MiB');
  return {schemaVersion:2,revision,payload,checksum:await hash(JSON.stringify([2,revision,payload]))};
}
export async function verify(record){
  if(!record||![1,2].includes(record.schemaVersion)||!revisionOK(record.revision)||typeof record.payload!=='string'||!(/^[a-f0-9]{64}$/).test(record.checksum))fail('FORMAT','Formato de save incompatível');
  if(enc.encode(record.payload).length>MAX)fail('SIZE','Save excede 32 MiB');
  const expected=await hash(record.schemaVersion===1?record.payload:JSON.stringify([2,record.revision,record.payload]));
  if(expected!==record.checksum)fail('CHECKSUM','Save corrompido');
  let state;try{state=JSON.parse(record.payload)}catch{fail('FORMAT','JSON inválido')}
  validJSON(state);return state;
}
const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function classify(e){return e instanceof SaveError?e:new SaveError(e?.name==='QuotaExceededError'?'QUOTA':'STORAGE',e?.message||'Falha de armazenamento',e)}
export function openStore(name='xodo-v7'){
  return new Promise((ok,no)=>{
    let settled=false;const r=indexedDB.open(name,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('saves'))r.result.createObjectStore('saves')};
    r.onblocked=()=>{settled=true;no(new SaveError('BLOCKED','Feche as outras abas para abrir o banco'))};
    r.onerror=()=>no(classify(r.error));
    r.onsuccess=()=>{const db=r.result;if(settled){db.close();return}db.onversionchange=()=>db.close();ok(db)};
  })
}
async function snapshots(db){
  const tx=db.transaction('saves'),s=tx.objectStore('saves');
  return Promise.all([request(s.get('current')),request(s.get('previous'))]);
}
const equal=(a,b)=>a===undefined||b===undefined?a===b:
  a?.schemaVersion===b?.schemaVersion&&a?.revision===b?.revision&&a?.payload===b?.payload&&a?.checksum===b?.checksum;
function commit(db, expected, next, previous, quarantine){
  return new Promise((ok,no)=>{
    let conflict=false;let tx;
    try{tx=db.transaction('saves','readwrite',{durability:'strict'})}catch(e){no(classify(e));return}
    const s=tx.objectStore('saves'),a=s.get('current'),b=s.get('previous');
    let count=0;
    const compare=()=>{if(++count!==2)return;try{
      if(!equal(a.result,expected[0])||!equal(b.result,expected[1])){conflict=true;tx.abort();return}
      if(previous!==undefined)s.put(previous,'previous');
      if(quarantine!==undefined)s.put(quarantine,'quarantine');
      s.put(next,'current');
    }catch(e){try{tx.abort()}catch{}no(classify(e))}};
    a.onsuccess=b.onsuccess=compare;
    tx.oncomplete=()=>ok(next);
    tx.onabort=()=>no(conflict?new SaveError('CONFLICT','Progresso mudou em outra aba; recarregue'):classify(tx.error??new Error('Gravação abortada')));
  })
}
export async function load(db,key='current'){
  const record=await request(db.transaction('saves').objectStore('saves').get(key));
  return record===undefined?null:{state:await verify(record),revision:record.revision,checksum:record.checksum};
}
export async function save(db,state,expectedRevision){
  if(!revisionOK(expectedRevision))fail('FORMAT','Revisão inválida');
  const snap=await snapshots(db),[current]=snap;
  if(current!==undefined)await verify(current);
  if((current?.revision??0)!==expectedRevision)fail('CONFLICT','Progresso mudou em outra aba; recarregue');
  const next=await envelope(state,expectedRevision+1);
  return commit(db,snap,next,current);
}
// Recovery never trusts a corrupted head; keeps its bytes separately for investigation.
export async function recover(db){
  const snap=await snapshots(db),[current,previous]=snap;
  if(current===undefined&&previous===undefined)return null;
  if(current!==undefined){try{return {state:await verify(current),revision:current.revision,recovered:false}}catch{}}
  if(previous===undefined)fail('NO_BACKUP','Save inválido e nenhum backup disponível; importe um arquivo válido');
  const state=await verify(previous);
  const rev=Math.max(previous.revision,revisionOK(current?.revision)?current.revision:0)+1;
  const next=await envelope(state,rev);
  await commit(db,snap,next,previous,current);
  return {state,revision:rev,recovered:true};
}
export async function exportBackup(state,revision=0){return JSON.stringify(await envelope(state,revision))}
export async function importBackup(json,validate=()=>true){
  if(typeof json!=='string'||enc.encode(json).length>MAX*2)fail('SIZE','Arquivo de backup inválido ou muito grande');
  let r;try{r=JSON.parse(json)}catch{fail('FORMAT','Backup JSON inválido')}
  const state=await verify(r);
  if(!validate(state))fail('DOMAIN','Backup incompatível com as regras do jogo');
  return state;
}
async function transform(input,stream,limit){
  const reader=new Blob([input]).stream().pipeThrough(stream).getReader();let size=0;const chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit)fail('SIZE','Backup excede o limite');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
  const out=new Uint8Array(size);let at=0;for(const c of chunks){out.set(c,at);at+=c.length}return out;
}
export async function backupCode(state,revision=0){
  const data=enc.encode(await exportBackup(state,revision));
  const compressed=await transform(data,new CompressionStream('gzip'),MAX*2);
  let binary='';for(let i=0;i<compressed.length;i+=8192)binary+=String.fromCharCode(...compressed.subarray(i,i+8192));
  return 'XODO2.'+btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export async function readBackupCode(code,validate){
  if(typeof code!=='string'||code.length>MAX*3||!/^XODO2\.[A-Za-z0-9_-]+$/.test(code))fail('FORMAT','Código inválido');
  const data=Uint8Array.from(atob(code.slice(6).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  return importBackup(dec.decode(await transform(data,new DecompressionStream('gzip'),MAX*2)),validate);
}
// Migration uses a caller-supplied key and domain validator. Never removes the legacy copy.
export async function migrateLegacy(db,storage,key,convert,validate){
  const existing=await recover(db);if(existing)return {...existing,migrated:false};
  const legacy=storage.getItem(key);if(legacy===null)return null;
  const state=await convert(JSON.parse(legacy));if(!validate(state))fail('DOMAIN','Save legado incompatível');
  const created=await save(db,state,0);return {state,revision:created.revision,migrated:true};
}
