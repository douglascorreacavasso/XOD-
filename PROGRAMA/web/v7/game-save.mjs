import {openStore,load,save,recover,exportBackup,importBackup,backupCode,readBackupCode,SaveError} from './save.mjs';
import {acquireLeader} from './leader.mjs';
// Accept only recognizable game saves. Actual game validar() performs version-specific normalization at boot.
export function isGameSave(s){
 return Boolean(s&&typeof s==='object'&&typeof s.nome==='string'&&typeof s.forma==='string'&&s.forma.length>0&&s.n&&typeof s.n==='object'&&s.economia&&Number.isSafeInteger(s.economia.moedas)&&s.economia.moedas>=0);
}
export function snapshotGame(state){
 // Preserve the existing JSON transport contract (undefined object fields were already omitted).
 const snap=JSON.parse(JSON.stringify(state,(_k,v)=>{
  if(typeof v==='number'&&!Number.isFinite(v))throw new SaveError('FORMAT','Estado contém número não finito');
  return v;
 }));
 if(!isGameSave(snap))throw new SaveError('DOMAIN','Estado do XODÓ inválido');
 return snap;
}
export async function gameStore({name='xodo-v7-jogo',readLegacy,allowNew=false}={}){
 const lease=await acquireLeader(name+':writer');let db;
 try{
  db=await openStore(name);
  let record=lease.leader?await recover(db):await load(db);
  if(record&&!isGameSave(record.state))throw new SaveError('DOMAIN','Save não é do jogo XODÓ');
  if(!record&&lease.leader){
   let legacy;
   try{legacy=await readLegacy()}catch(e){if(!allowNew)throw new SaveError('LEGACY','Não foi possível consultar o save original. Nenhum novo save foi criado.',e)}
   if(legacy!=null){const state=snapshotGame(legacy),r=await save(db,state,0);record={state,revision:r.revision}}
  }
  let tail=Promise.resolve();
  const enqueue=fn=>{const p=tail.then(fn);tail=p.catch(()=>{});return p};
  const write=state=>enqueue(async()=>{
   if(!lease.leader)throw new SaveError('READ_ONLY',lease.reason);
   const r=await save(db,state,record?.revision??0);record={state,revision:r.revision};return r;
  });
  return {leader:lease.leader,reason:lease.reason,recovered:!!record?.recovered,read:()=>record?structuredClone(record.state):null,
   persist:state=>write(snapshotGame(state)),
   exportJSON:state=>exportBackup(snapshotGame(state??record?.state),record?.revision??0),
   exportCode:state=>backupCode(snapshotGame(state??record?.state),record?.revision??0),
   restoreJSON:async json=>write(await importBackup(json,isGameSave)),
   restoreCode:async code=>write(await readBackupCode(code,isGameSave)),
   close:async()=>{await tail;db.close();await lease.release()}
  };
 }catch(e){db?.close();await lease.release();throw e}
}
// A compact accessible panel; no new dependencies, and no legacy-mode changes.
export function installBackupPanel(store,getState,{beforeRestore=async()=>true,afterRestoreError=()=>{}}={}){
 const toolbar=document.querySelector('#fita');if(!toolbar)return;
 const button=document.createElement('button');button.className='btn s';button.id='backupV7';button.textContent='Backup V7';button.type='button';button.style.cssText='min-height:44px;flex-shrink:0';const brand=toolbar.querySelector('.marca');if(brand)brand.after(button);else toolbar.prepend(button);
 const dialog=document.createElement('dialog');dialog.style.cssText='position:fixed;inset:0;margin:auto;width:min(94vw,560px);max-width:94vw;max-height:90dvh;overflow:auto;box-sizing:border-box;padding:20px;border-radius:12px;background:#24172e;color:white;border:1px solid #b889c6';
 const h=document.createElement('h2');h.textContent='Backup do XODÓ';dialog.append(h);
 const note=document.createElement('p');note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 const text=document.createElement('textarea');text.rows=5;text.style.width='100%';text.setAttribute('aria-label','Código ou JSON do backup');
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Importar arquivo de backup');
 const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:12px 0';
 const add=(label,fn,enabled=true)=>{const b=document.createElement('button');b.className='btn s';b.style.minHeight='44px';b.textContent=label;b.disabled=!enabled;b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){note.textContent=e.message}finally{b.disabled=!enabled}};actions.append(b)};
 add('Baixar JSON',async()=>{const blob=new Blob([await store.exportJSON(getState())],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='xodo-backup-v7.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);note.textContent='Backup preparado para download.'});
 add('Gerar código',async()=>{text.value=await store.exportCode(getState());note.textContent='Copie e guarde o código.'});
 add('Restaurar',async()=>{if(!confirm('Substituir o progresso atual pelo backup e reiniciar?'))return;if(!await beforeRestore())return;try{const data=file.files[0]?await file.files[0].text():text.value.trim();if(data.startsWith('XODO2.'))await store.restoreCode(data);else await store.restoreJSON(data);location.reload()}catch(e){afterRestoreError();throw e}},store.leader);
 add('Fechar',()=>dialog.close());dialog.append(note,text,file,actions);document.body.append(dialog);button.onclick=()=>dialog.showModal();
 return dialog;
}
