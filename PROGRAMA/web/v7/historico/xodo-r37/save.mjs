const bytes = new TextEncoder();
export async function envelope(state, revision=0) {
 const payload=JSON.stringify(state); if(typeof payload!=='string') throw Error('Estado inválido');
 const checksum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.encode(payload))),x=>x.toString(16).padStart(2,'0')).join('');
 return {schemaVersion:1,revision,payload,checksum};
}
export async function verify(record){
 if(record?.schemaVersion!==1 || !Number.isSafeInteger(record.revision)||record.revision<0||typeof record.payload!=='string') throw Error('Formato incompatível');
 const state=JSON.parse(record.payload); if((await envelope(state)).payload!==record.payload || (await envelope(state)).checksum!==record.checksum) throw Error('Backup corrompido'); return state;
}
export function openStore(name='xodo-v7') {return new Promise((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Banco bloqueado por outra aba'));});}
export async function save(db,state,expectedRevision){
 if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw Error('Revisão inválida');
 const record=await envelope(state,expectedRevision+1);
 return new Promise((resolve,reject)=>{const tx=db.transaction('saves','readwrite'),s=tx.objectStore('saves');let conflict=false;const r=s.get('current');r.onsuccess=()=>{if((r.result?.revision??0)!==expectedRevision){conflict=true;tx.abort();return;}if(r.result)s.put(r.result,'previous');s.put(record,'current');};tx.oncomplete=()=>resolve(record);tx.onabort=()=>reject(conflict?Error('Conflito de revisão: recarregue o progresso'):tx.error??Error('Gravação abortada'));});
}
export async function load(db,key='current'){const record=await new Promise((resolve,reject)=>{const r=db.transaction('saves').objectStore('saves').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});return record?{state:await verify(record),revision:record.revision}:null;}
export async function exportBackup(state){return JSON.stringify(await envelope(state));}
export async function importBackup(json){return verify(JSON.parse(json));}
