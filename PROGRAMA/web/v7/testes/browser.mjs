import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import assert from 'node:assert/strict';import {createServer} from 'node:http';import {readFile,writeFile,mkdir} from 'node:fs/promises';import {resolve,extname,sep} from 'node:path';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'evidencias');
await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{let path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+sep))throw Error('bad path');res.setHeader('Content-Type',extname(path)==='.mjs'?'text/javascript':'text/html');res.end(await readFile(path))}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/bancada.html';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
const results=[], errors=[];
const check=async(name,fn)=>{try{await fn();results.push({name,passed:true});console.log('PASS',name)}catch(e){results.push({name,passed:false,error:String(e)});console.log('FAIL',name,e.message)}};
const ctx=await browser.newContext({viewport:{width:1366,height:768}});
async function page(db,context=ctx){const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'?db='+encodeURIComponent(db));await p.waitForFunction(()=>window.xodo);return p}
async function send(p,k){return p.evaluate(k=>{const s=window.xodo,v=s.status();return s.send({kind:k,epoch:v.epoch,expectedEpoch:v.epoch,price:50,destination:'Museu',loot:120})},k)}
try{
 await check('UI: fluxo de ida e retorno por cliques reais',async()=>{
  const p=await page('ui');for(const k of ['reserve','walk','cross','arrive','return','finish'])await p.locator('[data-cmd='+k+']').click();
  await p.waitForFunction(()=>window.xodo.status().phase==='CONSOLIDADO');
  assert.equal(await p.locator('#balance').textContent(),'220');await p.screenshot({path:out+'/bancada-desktop.png',fullPage:true});
  await p.locator('#export').click();await p.waitForFunction(()=>document.querySelector('#backup').value.length>0);await writeFile(out+'/backup-real.json',await p.locator('#backup').inputValue());await p.close();
 });
 await check('Mobile 390×844: controles e sem overflow horizontal',async()=>{
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await page('mobile',c);
  await p.locator('[data-cmd=reserve]').tap();await p.waitForFunction(()=>window.xodo.status().phase==='RESERVADO');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:out+'/bancada-mobile.png',fullPage:true});await c.close();
 });
 await check('Web Locks: segunda aba leitura, promoção após fechamento',async()=>{
  const a=await page('leader'),b=await page('leader');assert.equal(await a.evaluate(()=>xodo.leader),true);assert.equal(await b.evaluate(()=>xodo.leader),false);await assert.rejects(send(b,'reserve'),/Outra aba/);await send(a,'reserve');await a.close();await b.reload();await b.waitForFunction(()=>window.xodo);assert.equal(await b.evaluate(()=>xodo.leader),true);assert.equal(await b.evaluate(()=>xodo.status().balance),150);await b.close();
 });
 await check('IndexedDB: CAS em duas conexões impede sobreposição',async()=>{
  const p=await page('cas-page');const a=await p.evaluate(async()=>{const m=await import('./save.mjs');const db1=await m.openStore('cas-db'),db2=await m.openStore('cas-db');const r=await Promise.allSettled([m.save(db1,{n:1},0),m.save(db2,{n:2},0)]);const final=await m.load(db1);db1.close();db2.close();return {statuses:r.map(x=>x.status),codes:r.map(x=>x.reason?.code),final}});assert.equal(a.statuses.filter(x=>x==='fulfilled').length,1);assert.ok(a.codes.includes('CONFLICT'));assert.equal(a.final.revision,1);await p.close();
 });
 await check('IndexedDB: recuperação após corrupção com revisão crescente',async()=>{
  const p=await page('corrupt-page');const a=await p.evaluate(async()=>{const m=await import('./save.mjs');const db=await m.openStore('corrupt-db');await m.save(db,{n:1},0);const r=await m.save(db,{n:2},1);
   await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').put({...r,payload:'{"n":999}'},'current');tx.oncomplete=ok;tx.onabort=no});
   const repaired=await m.recover(db);const loaded=await m.load(db);const again=await m.recover(db);db.close();return {repaired,loaded,again}});assert.deepEqual(a.loaded.state,{n:1});assert.equal(a.loaded.revision,3);assert.equal(a.repaired.recovered,true);assert.equal(a.again.recovered,false);await p.close();
 });
 await check('Backup do perfil A em perfil limpo B: conteúdo idêntico',async()=>{
   const a=await page('export-a');for(const k of ['reserve','walk','cross','arrive','return','finish'])await send(a,k);
   const data=await a.evaluate(async()=>({state:xodo.read(),json:await xodo.exportJSON(),code:await xodo.exportCode()}));
   const bctx=await browser.newContext();const b=await page('fresh',bctx);await b.evaluate(json=>xodo.restoreJSON(json),data.json);assert.deepEqual(await b.evaluate(()=>xodo.read()),data.state);
   await b.evaluate(code=>xodo.restoreCode(code),data.code);assert.deepEqual(await b.evaluate(()=>xodo.read()),data.state);await writeFile(out+'/backup-code.txt',data.code);await bctx.close();await a.close()
 });
 await check('Migração genérica localStorage preserva original',async()=>{
  const p=await page('legacy-page');const a=await p.evaluate(async()=>{const m=await import('./save.mjs');localStorage.setItem('old-save','{"coins":150}');const db=await m.openStore('legacy-db');const migrate=()=>m.migrateLegacy(db,localStorage,'old-save',x=>({balance:x.coins}),x=>x.balance===150);const first=await migrate(),second=await migrate();const old=localStorage.getItem('old-save');db.close();return {first,second,old}});assert.equal(a.first.migrated,true);assert.equal(a.second.migrated,false);assert.equal(a.old,'{"coins":150}');await p.close();
 });
 const scenarios=[['reserve'],['reserve','walk'],['reserve','walk','cross'],['reserve','walk','cross','arrive'],['reserve','walk','cross','arrive','return'],['reserve','walk','cross','arrive','return','finish']];
 let passed=0,failed=0;const interruptions=[];
 // Independent tabs with unique IndexedDB names; each is closed without calling session.close.
 const total=Number(process.env.INTERRUPTIONS||200);let cursor=0;
 await Promise.all(Array.from({length:4},async()=>{while(cursor<total){const i=cursor++,steps=scenarios[i%scenarios.length],name='interrupt-'+i;let a,b;try{
    a=await page(name);for(const k of steps)await send(a,k);await a.close();a=null;b=await page(name);const v=await b.evaluate(()=>({status:xodo.status(),ledger:xodo.ledger(),state:xodo.read()}));
    const expected=steps.length<4?150:steps.length===6?220:100;
    const expectedPhase=steps.length<4?'ESTORNADO':steps.length===4?'NO_MUNDO':steps.length===5?'RETORNANDO':'CONSOLIDADO';
    assert.equal(v.status.balance,expected);assert.equal(v.status.phase,expectedPhase);assert.equal(v.ledger.balance,expected);assert.equal(v.ledger.entries.filter(e=>e.kind==='reserve').length,1);assert.equal(v.ledger.entries.filter(e=>e.kind==='cancel').length,steps.length<4?1:0);passed++;interruptions.push({i,steps:steps.join('/'),balance:v.status.balance,phase:v.status.phase,ok:true});
  }catch(e){failed++;interruptions.push({i,ok:false,error:String(e)})}finally{await a?.close().catch(()=>{});await b?.close().catch(()=>{})}if((passed+failed)%20===0)console.log('Interrupções',passed+failed,'/',total,'falhas',failed)}}));
 await check('Fechamentos e reaberturas de abas',async()=>{assert.equal(failed,0);assert.equal(passed,total)});
 await check('Sem erros JavaScript inesperados',async()=>assert.deepEqual(errors,[]));
 await writeFile(out+'/browser-results.json',JSON.stringify({browser:browser.version(),checks:results,interruptions:interruptions.sort((a,b)=>a.i-b.i),passed,failed,pageErrors:errors},null,2));
 console.log(JSON.stringify({checks:results.length,passed:results.filter(x=>x.passed).length,interruptions:passed,failed}));
 if(results.some(x=>!x.passed))process.exitCode=1;
}finally{await browser.close();await new Promise(ok=>server.close(ok))}
