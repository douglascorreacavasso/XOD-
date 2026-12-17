// Capturas diretas do programa em Chromium, sem gerar desenhos ou reconstruir telas.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const out='capturas-v6';await mkdir(out,{recursive:true});const origin='http://127.0.0.1:47872';
const server=spawn('python3',['-m','http.server','47872','--bind','127.0.0.1','--directory','PROGRAMA/web'],{stdio:'ignore'});
const results=[],errors=[];let browser;
async function capture(page,name,context){const filename=name+'.png';const bytes=await page.screenshot({path:out+'/'+filename,animations:'disabled'});results.push({file:filename,context,sha256:createHash('sha256').update(bytes).digest('hex')});}
try{
 for(let i=0;i<40;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 const page=await context.newPage();page.on('pageerror',e=>errors.push('pageerror: '+e.message));
 async function open(forma){await page.goto(origin+'/?foto=1&forma='+encodeURIComponent(forma));await page.waitForFunction(()=>window.__xodo?.X?.forma===new URLSearchParams(location.search).get('forma'),null,{timeout:20000});await page.waitForTimeout(700);}
 await open('capsula');await capture(page,'00-ovo','Estado inicial em prévia nativa ?forma=capsula');
 const formas=await page.evaluate(async()=>{const {FORMAS,ESTAGIOS}=await import('/xodo.js');return Object.entries(FORMAS).sort((a,b)=>ESTAGIOS.indexOf(a[1].estagio)-ESTAGIOS.indexOf(b[1].estagio)).map(([id,f])=>({id,nome:f.nome,estagio:f.estagio}));});
 const vinte=formas.filter(f=>['faisca','pipoquinha','parafuso','lendario'].includes(f.id));
 for(let i=0;i<vinte.length;i++){const f=vinte[i];await open(f.id);await page.locator('#bZoom').click();await page.waitForTimeout(600);await capture(page,'corpo-'+String(i+1).padStart(2,'0')+'-'+f.id,{...f,modo:'Prévia nativa de forma; não simula evolução cronológica'});}
 const advanced=formas.find(f=>f.estagio==='lenda')||formas.find(f=>f.estagio==='adulto');
 await open(advanced.id);await page.waitForTimeout(1800);
 const tabs=['evolucao'];
 for(const tab of tabs){const button=page.locator('[data-aba="'+tab+'"]');if(await button.isDisabled()){errors.push('aba bloqueada: '+tab);continue;}await button.click();await page.waitForTimeout(500);await capture(page,'tela-'+tab,{forma:advanced.id,aba:tab});}
 await page.locator('.mapa-evol-v6 summary').click();await page.locator('.mapa-evol-v6 select').waitFor();for(const id of ['capsula','faisca','pipoquinha','parafuso']){await page.locator('.mapa-evol-v6 select').selectOption(id);await page.locator('.mapa-evol-v6').scrollIntoViewIfNeeded();await capture(page,'fluxograma-'+id,'Fluxograma da regra real: '+id);}
 await page.locator('.mapa-evol-v6 summary').click();
 await open('faisca');await capture(page,'quarto-nivel-inicial','Quarto no estágio bebê, prévia nativa');
 await open('lendario');await page.waitForTimeout(1200);await capture(page,'quarto-nivel-avancado','Quarto no estágio lenda, prévia nativa');
 await page.locator('[data-aba="roupas"]').click();await page.locator('#fcF').waitFor({timeout:20000});
 for(const [id,phase] of [['c_drone_0','7'],['c_seis_pernas_0','5'],['c_humanoide_completo_0','8']]){await page.locator('#fcF').selectOption(phase);await page.locator('[data-corpo="'+id+'"]').click({timeout:20000});await page.waitForFunction(id=>window.__xodo.X.corpoEstilo===id,id,{timeout:15000});await page.locator('#bZoom').click();await page.waitForTimeout(600);await capture(page,'modelo-'+id,'Modelo de fábrica selecionado pela interface real');await page.locator('#bFechaZoom').click();}
 await open('parafuso');await page.waitForTimeout(1800);
 await page.evaluate(()=>window.__xodo.usarObjeto('portal'));await page.waitForTimeout(400);await capture(page,'portal-01-abrindo','Porta em animação');await page.waitForTimeout(700);await capture(page,'portal-02-aberto','Porta aberta');
 await page.evaluate(()=>window.__xodo.usarObjeto('portal'));await page.locator('.pp-topo').waitFor({timeout:45000});await capture(page,'portal-03-destinos','Painel real da alavanca e destinos');
 const m=page.locator('[data-pbase="M001"]');if(await m.count()){await m.click();await page.waitForFunction(()=>window.__xodo?.visita?.mundo?.id==='M001',null,{timeout:45000});await page.waitForTimeout(1000);await capture(page,'portal-04-universo-M001','Entrada efetiva no M001 pelo painel de destinos');}
}catch(e){errors.push(String(e));process.exitCode=1;}finally{await writeFile(out+'/manifesto.json',JSON.stringify({source:process.env.GITHUB_SHA||'local',app:'PROGRAMA/web',runtime:'Chromium real; núcleo de CELULAR/nucleo; servidor estático, não back-end Windows',results,errors},null,2));await browser?.close();server.kill();}
if(errors.length){console.error(errors);process.exitCode=1;}
