// arvore_corpos.mjs — árvore de evolução dos 197 corpos do XODÓ (07/12/2026): nível mínimo por fase e "de quem evolui" (mesmo jeito de andar, fase anterior).
// Uso: node arvore_corpos.mjs <pasta_saida>
import fs from 'node:fs'; import path from 'node:path';
import { CORPOS_V2 } from '../web/corpos_v2.js'; import { NIVEL_FASE } from '../web/regras_jogo.js';
const saida = process.argv[2] || '.'; fs.mkdirSync(saida, { recursive: true });
const por = (a, f) => a.reduce((m, x) => ((m[f(x)] ||= []).push(x), m), {});
const nos = CORPOS_V2.map(c => ({ id: c.id, nome: c.nome, grupo: c.grupo, fase: c.fase, loco: c.loco, nivel_min: NIVEL_FASE[c.fase] }));
const porLoco = por(nos, n => n.loco);
for (const n of nos) {   // pai: mesmo jeito de andar na fase imediatamente anterior mais próxima; se não houver, o corpo da fase anterior mais parecido (qualquer jeito)
  let pai = null; for (let f = n.fase - 1; f >= 0 && !pai; f--) pai = (porLoco[n.loco] || []).find(m => m.fase === f && m.grupo === n.grupo) || (porLoco[n.loco] || []).find(m => m.fase === f) || null;
  if (!pai && n.fase > 0) pai = nos.filter(m => m.fase === n.fase - 1)[0] || null; n.de = pai ? pai.id : null;
}
fs.writeFileSync(path.join(saida, 'arvore_evolucao_corpos.json'), JSON.stringify({ gerado: '2026-12-07', regra: 'nivel_min = NIVEL_FASE[fase]; corpo só abre quando o nível do Xodó >= nivel_min', NIVEL_FASE, corpos: nos }, null, 1));
let md = '# Árvore de evolução dos corpos do XODÓ (07/12/2026)\n\nCada corpo só abre no nível indicado (trava por nível; fase 0–9). "Vem de" = corpo da fase anterior com o mesmo jeito de andar (quando existe).\n\n';
md += '| Fase | Nível mínimo | Corpos |\n|---:|---:|---:|\n' + NIVEL_FASE.map((n, f) => `| ${f} | ${n} | ${nos.filter(x => x.fase === f).length} |`).join('\n') + '\n\n';
for (const [loco, l] of Object.entries(porLoco).sort((a, b) => b[1].length - a[1].length)) {
  md += `## Andar: ${loco} (${l.length})\n\n`;
  for (let f = 0; f <= 9; f++) { const g = l.filter(x => x.fase === f); if (!g.length) continue; md += `- **Fase ${f} · nível ${NIVEL_FASE[f]}**: ` + g.map(x => `${x.nome} (${x.id}${x.de ? ' ← ' + x.de : ''})`).join('; ') + '\n'; }
  md += '\n';
}
fs.writeFileSync(path.join(saida, 'ARVORE_EVOLUCAO_CORPOS_07DEZ.md'), md);
console.log(nos.length, 'corpos;', nos.filter(n => !n.de && n.fase > 0).length, 'sem pai');
