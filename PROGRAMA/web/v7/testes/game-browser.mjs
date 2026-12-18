// Tests real source app.js against the shipped local common runtime, not a rebuilt distributable.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
import {createServer} from 'node:http';import {readFile,mkdir,writeFile} from 'node:fs/promises';import {resolve,extname,sep} from 'node:path';import assert from 'node:assert/strict';
import {novoXodo,validar} from '../../xodo.js';
const web=resolve(import.meta.dirname,'../..'),repo=resolve(web,'../..'),nucleo=resolve(repo,'CELULAR/nucleo'),out=resolve(web,'v7/evidencias');
await mkdir(out,{recursive:true});const MIME={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
const missing=new Set();
const server=createServer(async(req,res)=>{let path;try{
 const route=new URL(req.url,'http://127.0.0.1').pathname;
 if(route.startsWith('/api/')){res.statusCode=503;res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({erro:'CI offline: usar fallback local do CELULAR'}))}
 const isN=route.startsWith('/nucleo/'),root=isN?nucleo:web;path=resolve(root,'.'+(isN?route.slice(7):route==='/'?'/index.html':route));if(!path.startsWith(root+sep))throw Error('invalid path');
 res.setHeader('Content-Type',MIME[extname(path)]||'application/octet-stream');res.end(await readFile(path));
}catch{missing.add(path||req.url);res.statusCode=404;res.end('not found')}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/index.html?flags=saveV7';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const checks=[],errors=[];let failure=null;
const context=await browser.newContext({viewport:{width:1366,height:768},acceptDownloads:true});
async function open(ctx){const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForFunction(()=>window.__pronto&&window.__xodo?.X,{},{timeout:90000});return page}
async function dismiss(p){const b=p.locator('#bEntrar');if(await b.isVisible())await b.click();await p.waitForFunction(()=>!document.querySelector('#abertura')||document.querySelector('#abertura').classList.contains('oculto'))}
async function inspect(p){return p.evaluate(async()=>{const {openStore,load}=await import('./v7/save.mjs');const db=await openStore('xodo-v7-jogo');try{return await load(db)}finally{db.close()}})}
try{
 const legacy=validar(novoXodo('Xodó CI'));legacy.economia.moedas=233;
 await context.addInitScript(s=>{if(!localStorage.getItem('xodo_xodo'))localStorage.setItem('xodo_xodo',JSON.stringify(s));localStorage.setItem('xodo_tour_visto','1')},legacy);
 const p=await open(context);await dismiss(p);
 assert.equal(await p.evaluate(()=>__xodo.X.nome),'Xodó CI');assert.equal((await inspect(p)).state.economia.moedas,233);
 assert.ok(await p.locator('#cena canvas').isVisible());checks.push('Migração do save real, boot do jogo e canvas 3D');
 const care=p.locator('#inicioCarinhoV7');await care.click();await p.waitForFunction(()=>window.__xodo.X.inicio.acariciou);
 await p.waitForFunction(async()=>{const {openStore,load}=await import('./v7/save.mjs');const db=await openStore('xodo-v7-jogo');try{return !!(await load(db))?.state.inicio?.acariciou}finally{db.close()}},{},{timeout:30000});
 await p.screenshot({path:resolve(out,'jogo-3d-primeiro-cuidado.png')});checks.push('Primeiro carinho por botão real e persistência confirmada');
 const secondary=await context.newPage();await secondary.goto(url);await secondary.waitForFunction(()=>document.querySelector('#stSalvo')?.textContent.includes('Somente leitura'));assert.ok(!(await secondary.evaluate(()=>!!window.__xodo)));await secondary.close();checks.push('Outra aba do jogo bloqueia escrita');
 await p.getByRole('button',{name:'Backup V7'}).click();await p.getByRole('button',{name:'Gerar código'}).click();const field=p.getByRole('textbox',{name:'Código ou JSON do backup'});await p.waitForFunction(()=>document.querySelector('dialog textarea')?.value.startsWith('XODO2.'));
 const code=await field.inputValue();await writeFile(resolve(out,'jogo-backup-code.txt'),code);await p.screenshot({path:resolve(out,'jogo-3d-backup.png')});await p.close();
 const restored=await open(context);await dismiss(restored);assert.equal(await restored.evaluate(()=>__xodo.X.inicio.acariciou),true);assert.equal((await inspect(restored)).state.economia.moedas,233);assert.equal(await restored.evaluate(()=>JSON.parse(localStorage.getItem('xodo_xodo')).inicio.acariciou),false);checks.push('Reabertura do jogo recupera carinho e saldo; legado preservado');await restored.close();
 const clean=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await clean.addInitScript(()=>localStorage.setItem('xodo_tour_visto','1'));
 const q=await open(clean);await dismiss(q);await q.getByRole('button',{name:'Backup V7'}).click();await q.getByRole('textbox',{name:'Código ou JSON do backup'}).fill(code);
 q.once('dialog',d=>d.accept());await q.getByRole('button',{name:'Restaurar',exact:true}).click();await q.waitForFunction(()=>window.__pronto&&window.__xodo?.X?.nome==='Xodó CI',{},{timeout:90000});await dismiss(q);assert.equal(await q.evaluate(()=>__xodo.X.inicio.acariciou),true);assert.equal((await inspect(q)).state.economia.moedas,233);await q.screenshot({path:resolve(out,'jogo-3d-restaurado-mobile.png')});checks.push('Backup restaurado no jogo 3D em contexto limpo e viewport mobile');await clean.close();
 assert.deepEqual(errors,[]);checks.push('Sem exceções JavaScript');
}catch(e){failure=String(e);console.error(e);for(const p of context.pages()){await p.screenshot({path:resolve(out,'jogo-falha.png'),timeout:5000}).catch(()=>{})}}
finally{await writeFile(resolve(out,'game-browser-results.json'),JSON.stringify({checks,errors,missing:[...missing],failure,browser:browser.version(),scope:'Fonte do jogo com núcleo CELULAR previamente publicado; headless software; não é dispositivo físico'},null,2));console.log(JSON.stringify({checks,errors,missing:missing.size,failure}));await browser.close();await new Promise(ok=>server.close(ok));if(failure)process.exitCode=1}
