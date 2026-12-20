// testes_navegador_save_v6.mjs — teste REAL em Chromium do save da pasta CELULAR (rodada 41).
// Sobe um servidor estático da pasta CELULAR (a mesma que o GitHub Pages publica), abre o jogo,
// grava, recarrega, apaga o localStorage e confere que o IndexedDB devolve o save,
// força erro de cota do localStorage e confere que a gravação ainda passa pelo IndexedDB,
// e abre uma segunda aba para conferir que ela fica só leitura.
// Uso: node PROGRAMA/ferramentas/testes_navegador_save_v6.mjs   (precisa de playwright + chromium)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { novoXodo, validar } from '../web/xodo.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..', '..');
const CEL = resolve(RAIZ, 'CELULAR');
const SAIDA = resolve(RAIZ, 'PROGRAMA', 'SAIDA');
await mkdir(SAIDA, { recursive: true });

const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const faltando = new Set();
const server = createServer(async (req, res) => {
  let caminho;
  try {
    const rota = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    caminho = resolve(CEL, '.' + (rota === '/' ? '/index.html' : rota));
    if (!caminho.startsWith(CEL + sep) && caminho !== CEL) throw new Error('caminho inválido');
    res.setHeader('Content-Type', MIME[extname(caminho)] || 'application/octet-stream');
    res.end(await readFile(caminho));
  } catch { faltando.add(caminho || req.url); res.statusCode = 404; res.end('nao encontrado'); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + server.address().port + '/index.html';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const checks = [], erros = [];
let falha = null;

const antigo = validar(novoXodo('Xodó Teste'));
antigo.economia.moedas = 233;
const semente = `(() => { try { if (!localStorage.getItem('xodo_xodo')) localStorage.setItem('xodo_xodo', ${JSON.stringify(JSON.stringify(antigo))}); localStorage.setItem('xodo_tour_visto', '1'); localStorage.setItem('xodo_abertura_vista', '1'); } catch (e) {} })()`;

const prontidao = async (page) => { page.on('pageerror', (e) => erros.push(String(e && e.message || e))); await page.goto(base, { waitUntil: 'load', timeout: 90000 }); await page.waitForFunction(() => window.__pronto && window.__xodo && window.__xodo.X, null, { timeout: 120000 }); };
const lerLocal = (page) => page.evaluate(() => { const t = localStorage.getItem('xodo_xodo'); if (!t) return null; const o = JSON.parse(t); return o && o.__xodo === 1 ? { envelope: true, t: o.t, moedas: JSON.parse(o.d).economia.moedas } : { envelope: false, moedas: o.economia && o.economia.moedas }; });
const lerIdb = (page) => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('xodo_v6', 1); r.onupgradeneeded = () => { try { r.result.createObjectStore('estados'); } catch (e) {} }; r.onerror = () => ok(null); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('estados')) return ok(null); const q = db.transaction('estados', 'readonly').objectStore('estados').get('xodo_xodo'); q.onsuccess = () => { const v = q.result; ok(v && typeof v.json === 'string' ? { t: v.t, moedas: JSON.parse(v.json).economia.moedas } : null); }; q.onerror = () => ok(null); }; }));

try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(semente);
  const p = await ctx.newPage();
  await prontidao(p);
  checks.push('jogo CELULAR abriu no Chromium (com WebGL por software)');

  assert.equal(await p.evaluate(() => window.__xodo.X.economia.moedas), 233, 'save antigo (texto cru) lido');
  checks.push('save antigo em texto cru continua sendo lido');

  assert.equal(await p.evaluate(async () => { window.__xodo.X.economia.moedas = 777; return await window.__xodo.salvar(); }), true, 'salvar devolveu true');
  const loc = await lerLocal(p);
  assert.ok(loc && loc.envelope === true && loc.moedas === 777, 'localStorage com envelope __xodo:1 e 777 — veio ' + JSON.stringify(loc));
  const idb = await lerIdb(p);
  assert.ok(idb && idb.moedas === 777, 'IndexedDB xodo_v6/estados com 777 — veio ' + JSON.stringify(idb));
  checks.push('gravação real: localStorage (envelope) E IndexedDB com o mesmo valor');

  await prontidao(p);
  assert.equal(await p.evaluate(() => window.__xodo.X.economia.moedas), 777, 'reabrir mantém');
  checks.push('recarregar a página mantém o valor gravado');

  await p.evaluate(() => localStorage.removeItem('xodo_xodo'));
  await prontidao(p);
  assert.equal(await p.evaluate(() => window.__xodo.X.economia.moedas), 777, 'sem localStorage, IndexedDB devolve');
  checks.push('apagando o localStorage, o jogo recupera do IndexedDB');

  await p.evaluate(() => { const orig = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('cheio', 'QuotaExceededError'); }; window.__restaurarSetItem = () => { Storage.prototype.setItem = orig; }; });
  // o jogo pode ter regravado o localStorage no intervalo de 20 s; guarda o que havia antes da cota
  const antes = await lerLocal(p);
  assert.ok(antes === null || antes.moedas === 777, 'localStorage antes da cota deve estar vazio ou 777 — veio ' + JSON.stringify(antes));
  assert.equal(await p.evaluate(async () => { window.__xodo.X.economia.moedas = 888; return await window.__xodo.salvar(); }), true, 'com localStorage estourando, salvar ainda devolve true (IndexedDB)');
  const idb2 = await lerIdb(p);
  assert.ok(idb2 && idb2.moedas === 888, 'IndexedDB tem 888 — veio ' + JSON.stringify(idb2));
  assert.deepEqual(await lerLocal(p), antes, 'localStorage não mudou (a exceção de cota foi respeitada)');
  await prontidao(p);
  assert.equal(await p.evaluate(() => window.__xodo.X.economia.moedas), 888, 'recarregou com 888 vindo do IndexedDB');
  checks.push('localStorage cheio (QuotaExceededError): a gravação passa pelo IndexedDB e sobrevive ao reload');

  const p2 = await ctx.newPage();
  await prontidao(p2);
  await p2.waitForFunction(() => { const a = document.querySelector('#avisoAba'); return a && getComputedStyle(a).display !== 'none'; }, null, { timeout: 15000 });
  checks.push('segunda aba mostra o aviso de "só leitura"');
  assert.equal(await p2.evaluate(async () => await window.__xodo.salvar()), false, 'segunda aba não grava');
  checks.push('segunda aba não grava (salvar devolve false)');
  await p2.close();

  await p.evaluate(async () => { window.__xodo.X.economia.moedas = 999; return await window.__xodo.salvar(); });
  assert.equal((await lerLocal(p)).moedas, 999, 'primeira aba continua gravando depois que a segunda fechou');
  checks.push('primeira aba continua gravando depois que a segunda fecha');

  assert.deepEqual(erros, [], 'sem exceções JavaScript: ' + erros.join(' | '));
  checks.push('nenhuma exceção JavaScript na página');
  await ctx.close();
} catch (e) { falha = String(e && e.stack || e); console.error(e); }
finally {
  await mkdir(SAIDA, { recursive: true });
  await writeFile(resolve(SAIDA, 'navegador-save.json'), JSON.stringify({ checks, erros, faltando: [...faltando], falha, navegador: browser.version(), escopo: 'CELULAR real em Chromium headless com WebGL por software (131? ver navegador); não é aparelho físico' }, null, 2));
  console.log(JSON.stringify({ checks: checks.length, erros: erros.length, faltando: [...faltando], falha }));
  await browser.close();
  await new Promise((ok) => server.close(ok));
  if (falha) process.exitCode = 1;
}
