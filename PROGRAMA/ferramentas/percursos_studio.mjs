// percursos_studio.mjs — confere a conectividade geométrica dos mundos do XODÓ Studio (06/12/2026, Claude). SÓ LÊ os mundos; grava o relatório.
// Uso: node percursos_studio.mjs [pasta_dos_mundos] [--so m0_0,m0_1]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const aqui = path.dirname(new URL(import.meta.url).pathname.replace(/^\//, ''));
const { analisarMundo, classificar } = await import(pathToFileURL(path.join(aqui, '..', 'web', 'percursos.js')));
const pasta = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'C:/Users/Douglas/Documents/GitHub/Studio XODO/mundos';
const soI = process.argv.indexOf('--so'), so = soI > 0 ? new Set(process.argv[soI + 1].split(',')) : null;
const pI = process.argv.indexOf('--passo'), passo = pI > 0 ? +process.argv[pI + 1] : 0.5;
const t0 = Date.now(), res = [], contagem = {};
for (const f of fs.readdirSync(pasta).filter(n => n.endsWith('.json')).sort()) {
  if (so && !so.has(f.replace('.json', ''))) continue;
  let w; try { w = JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')); } catch (e) { res.push({ id: f, classe: 'json_invalido', erro: String(e.message).slice(0, 80) }); continue; }
  let r; try { r = analisarMundo(w, { passo }); } catch (e) { r = { ok: false, id: w.id, motivo: 'erro: ' + String(e.message).slice(0, 80) }; }
  r.classe = classificar(r); contagem[r.classe] = (contagem[r.classe] || 0) + 1; res.push(r);
}
const saida = { quando: new Date().toISOString(), mundos: res.length, segundos: +((Date.now() - t0) / 1000).toFixed(1), contagem, resultados: res };
const dir = 'E:/PROJETOS/XODO/SIMULACOES'; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'percursos_studio.json'), JSON.stringify(saida, null, 1));
const L = ['# Percursos dos mundos do XODÓ Studio (conferência geométrica)', '', `Mundos: ${res.length}. Resolução da grade: ${passo} unidade. Feito em ${saida.segundos} s.`, '', 'Regra: o bichinho anda, sobe degraus de até 0,6 unidade e rampas; "com pulo" aceita saltos de até 1,3 de altura e 2 de vão, e quedas de até 3. **Não é prova de jogo**: não simula mecanismos móveis (labirintos vivos, plataformas) nem enigmas.', '', '| Classe | Mundos |', '|---|---|'];
for (const [k, v] of Object.entries(contagem).sort((a, b) => b[1] - a[1])) L.push(`| ${k} | ${v} |`);
L.push('', '## Mundos que merecem revisão (nascimento preso, isolado ou parcial)', '', '| Mundo | Classe | Peças | % alcançado andando | % com pulo | Objetos de regra alcançáveis (pulo/total) |', '|---|---|---|---|---|---|');
for (const r of res.filter(x => ['nascimento_preso', 'isolado', 'parcial', 'sem_dados', 'json_invalido'].includes(x.classe)).slice(0, 120)) L.push(`| ${r.id} | ${r.classe} | ${r.pecas ?? '—'} | ${r.andando ? Math.round(r.andando.fracao * 100) : '—'} | ${r.comPulo ? Math.round(r.comPulo.fracao * 100) : '—'} | ${r.objetosDeRegra ? r.objetosDeRegra.alcancaveisComPulo + '/' + r.objetosDeRegra.total : '—'} |`);
fs.writeFileSync('C:/Users/Douglas/Downloads/RELATORIOS_SAIDA_CLAUDE_douglas.cavasso/01DEZ_xodo_quarto_interativo/PERCURSOS_STUDIO.md', L.join('\n'));
console.log(JSON.stringify(saida.contagem), `${res.length} mundos em ${saida.segundos}s`);
