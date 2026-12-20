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
const checks=[],errors=[],fps=[];let failure=null;const started=Date.now();
const context=await browser.newContext({viewport:{width:1366,height:768},acceptDownloads:true,recordVideo:{dir:resolve(out,'r39b-videos'),size:{width:854,height:480}}});
async function open(ctx){const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForFunction(()=>window.__pronto&&window.__xodo?.X,{},{timeout:90000});return page}
async function dismiss(p){const b=p.locator('#bEntrar');if(await b.isVisible())await b.click();await p.waitForFunction(()=>!document.querySelector('#abertura')||document.querySelector('#abertura').classList.contains('oculto'))}
async function inspect(p){return p.evaluate(async()=>{const {openStore,load}=await import('./v7/save.mjs');const db=await openStore('xodo-v7-jogo');try{return await load(db)}finally{db.close()}})}
async function sampleFPS(p,phase){
 const samples=await p.evaluate(async()=>{const times=[];let last;for(let i=0;i<60;i++){const t=await new Promise(r=>requestAnimationFrame(r));if(last!==undefined)times.push(t-last);last=t;}return times;});
 const sum=samples.reduce((a,b)=>a+b,0);
 fps.push({phase,frames:samples.length,mean:Number((1000*samples.length/sum).toFixed(1)),minimum:Number((1000/Math.max(...samples)).toFixed(1)),scope:'Chromium headless / software rendering'});
}
async function waitStored(p,kind){
 const deadline=Date.now()+120000;
 const matches=s=>{
  if(!s)return false;
  if(kind==='care')return s.inicio?.acariciou;
  if(kind==='bebe')return s.estagio==='bebe'&&s.inicio?.alimentou&&s.inventarioComida.bateria===0;
  if(kind==='arrive')return s.viagemV7?.mundo==='M001'&&s.habitat.mundosVisitados.includes('M001');
  if(kind==='return')return s.viagemV7===null&&s.habitat.mundosVisitados.includes('M001');
  return false;
 };
 // Poll resolved IndexedDB records in Node; an async browser predicate can appear truthy before its Promise resolves.
 while(Date.now()<deadline){const s=(await inspect(p))?.state;if(matches(s))return s;await new Promise(r=>setTimeout(r,300));}
 throw Error('Tempo esgotado esperando revisão persistida: '+kind);
}
try {
 const legacy=validar(novoXodo('Xodó R39B'));legacy.economia.moedas=233;
 await context.addInitScript(s=>{if(!localStorage.getItem('xodo_xodo'))localStorage.setItem('xodo_xodo',JSON.stringify(s));localStorage.setItem('xodo_tour_visto','1')},legacy);
 let p=await open(context);await dismiss(p);
 await p.locator('#inicioCarinhoV7').click();await waitStored(p,'care');
 await p.locator('#inicioComida').click();assert.match(await p.locator('#inicioComida').innerText(),/Oferecer/);
 assert.equal(await p.evaluate(()=>[...__xodo.quarto.objs.keys()].filter(k=>k.startsWith('comida_colocada_')).length),1);
 await p.screenshot({path:resolve(out,'r39b-capsula-bateria.png')});
 await p.locator('#inicioComida').click();
 await p.waitForFunction(()=>__xodo.X.inventarioComida.bateria===0);
 // Force the actual page beforeunload save event during the animation; the durable save must still be the pre-consumption state.
 await p.evaluate(()=>window.dispatchEvent(new Event('beforeunload')));
 const mid=(await inspect(p)).state;assert.equal(mid.inventarioComida.bateria,1);assert.equal(mid.inicio.alimentou,false);
 await p.close();p=await open(context);await dismiss(p);
 assert.equal(await p.evaluate(()=>__xodo.X.inventarioComida.bateria),1);assert.equal(await p.evaluate(()=>__xodo.X.inicio.alimentou),false);
 checks.push('Fechar durante alimentação preserva a bateria e o primeiro carinho');console.log(checks.at(-1));
 await p.locator('#inicioComida').click();await p.locator('#inicioComida').click();
 const born=await waitStored(p,'bebe');assert.equal(born.comidas.bateria,1);assert.equal(born.evolucoesAnteriores.filter(e=>e.estagio==='ovo').length,1);
 await p.screenshot({path:resolve(out,'r39b-nascimento.png')});await sampleFPS(p,'bebe no quarto');checks.push('Alimentação física, eclosão automática e gravação de exatamente uma bateria/evolução');console.log(checks.at(-1));
 await p.close();p=await open(context);await dismiss(p);
 assert.equal(await p.evaluate(()=>__xodo.X.estagio),'bebe');assert.equal(await p.evaluate(()=>__xodo.X.inventarioComida.bateria),0);checks.push('Bebê recuperado após nova abertura');
 await p.locator('#inicioPortaV7').click();await p.waitForTimeout(1800);await p.locator('#inicioPortaV7').click();
 await p.locator('#ppPuxar').waitFor({state:'visible',timeout:100000});
 await p.locator('#ppPuxar').click();await p.waitForFunction(()=>document.querySelector('#ppRes')?.textContent.includes('Biblioteca Studio indisponível'),{},{timeout:30000});
 assert.ok(await p.locator('[data-pbase="M001"]').isVisible());assert.ok(!(await p.evaluate(()=>__xodo.X.portal?.ultimoGiro)));
 checks.push('Studio offline não consome sorteio; M001 permanece disponível');console.log(checks.at(-1));
 await p.locator('[data-pbase="M001"]').click();await waitStored(p,'arrive');
 assert.equal(await p.evaluate(()=>__xodo.visita?.mundo.id),'M001');assert.equal((await inspect(p)).state.economia.moedas,233);
 await p.screenshot({path:resolve(out,'r39b-primeiro-mundo.png')});await sampleFPS(p,'M001');checks.push('Travessia física real para M001 e primeira chegada salva sem cobrança');
 await p.locator('#bVoltarPorta').click();await waitStored(p,'return');
 assert.equal(await p.evaluate(()=>__xodo.visita),null);assert.equal((await inspect(p)).state.economia.moedas,233);
 await p.screenshot({path:resolve(out,'r39b-retorno.png')});checks.push('Retorno gratuito real ao quarto; histórico preservado');
 await p.close();p=await open(context);await dismiss(p);assert.equal(await p.evaluate(()=>__xodo.X.estagio),'bebe');assert.equal(await p.evaluate(()=>__xodo.visita),null);assert.ok((await inspect(p)).state.habitat.mundosVisitados.includes('M001'));assert.equal((await inspect(p)).state.economia.moedas,233);checks.push('Reabertura após viagem confirma estágio, histórico e saldo');
 assert.deepEqual(errors,[]);assert.equal(missing.size,0);checks.push('Nenhuma exceção de JavaScript e nenhum arquivo local ausente');
}catch(e){failure=String(e);console.error(e);for(const p of context.pages()){await p.screenshot({path:resolve(out,'r39b-falha.png'),timeout:5000}).catch(()=>{});console.error(await p.evaluate(()=>({estagio:__xodo?.X?.estagio,inicio:__xodo?.X?.inicio,visita:__xodo?.visita?.mundo?.id,pos:__xodo?.pos?.toArray(),painel:document.querySelector('#painel')?.innerText.slice(0,600),porta:document.querySelector('#portaPainel')?.innerText})).catch(()=>null))}}
finally{await writeFile(resolve(out,'onboarding-results.json'),JSON.stringify({checks,errors,missing:[...missing],failure,browser:browser.version(),fps,elapsedSeconds:(Date.now()-started)/1000,scope:'Jogo real; Chromium software; Studio indisponível, mundo M001 local; sem teste de dispositivo físico'},null,2));console.log(JSON.stringify({checks,errors,missing:missing.size,failure}));await context.close();await browser.close();await new Promise(ok=>server.close(ok));if(failure)process.exitCode=1}
