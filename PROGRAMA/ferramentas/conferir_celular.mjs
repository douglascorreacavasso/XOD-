// conferir_celular.mjs — CELULAR/ tem de ser igual a PROGRAMA/web depois das trocas de caminho feitas pelo build.
// Uso: node PROGRAMA/ferramentas/conferir_celular.mjs   (código 0 = igual; 1 = diferente ou ausente)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const web = path.join(RAIZ, 'PROGRAMA', 'web'), cel = path.join(RAIZ, 'CELULAR');
const troca = (s) => s.replaceAll("'/nucleo/", "'./nucleo/").replaceAll('"/nucleo/', '"./nucleo/').replaceAll('`/nucleo/', '`./nucleo/');
let difs = [], iguais = 0;
for (const n of fs.readdirSync(web).sort()) {
  if (n.includes('.antes_') || n.endsWith('.bak') || n.startsWith('gemini-code-') || n === 'index.html') continue;
  if (!/\.(js|html|css)$/.test(n)) continue;
  const alvo = path.join(cel, n);
  if (!fs.existsSync(alvo)) { difs.push(n + ' (ausente no CELULAR)'); continue; }
  if (fs.readFileSync(alvo, 'utf8') === troca(fs.readFileSync(path.join(web, n), 'utf8'))) iguais++; else difs.push(n + ' (diferente)');
}
console.log('celular: ' + iguais + ' iguais, ' + difs.length + ' diferentes');
for (const d of difs.slice(0, 40)) console.log('  ' + d);
if (difs.length) { console.log('Rode: python PROGRAMA/build_celular.py'); process.exit(1); }
