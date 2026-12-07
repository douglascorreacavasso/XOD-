// tour.js — tour guiado com balõezinhos que apontam cada controle e dizem a ordem (regra do doug de 01/12/2026: todo programa tem).
// Cores suaves (regra de conforto visual): sem piscar, sem brilho forte. Funciona com mouse e dedo. Escrito pelo Claude em 01/12/2026.
const CSS = `
.tour-v{position:fixed;inset:0;z-index:9000;pointer-events:none}
.tour-foco{position:fixed;border-radius:12px;box-shadow:0 0 0 9999px rgba(12,10,24,.62),0 0 0 3px #e8cf96;transition:all .25s ease;pointer-events:none}
.tour-foco.pulsa{animation:tourPulso 1.25s ease-in-out infinite}.tour-indica{position:fixed;width:34px;height:34px;z-index:9002;color:#ffd36b;font:bold 31px/34px sans-serif;filter:drop-shadow(0 3px 4px #000);animation:tourSeta .8s ease-in-out infinite alternate;pointer-events:none}@keyframes tourPulso{50%{box-shadow:0 0 0 9999px rgba(12,10,24,.62),0 0 0 7px rgba(255,211,107,.65),0 0 22px #ffd36b}}@keyframes tourSeta{to{transform:translateY(7px)}}
.tour-balao{position:fixed;max-width:min(320px,86vw);background:#fff6e4;color:#2b2100;border-radius:16px;padding:12px 14px;box-shadow:0 10px 28px rgba(0,0,0,.4);pointer-events:auto;font:14px/1.45 'Segoe UI',sans-serif;z-index:9001}
.tour-balao b{display:block;font-size:11px;letter-spacing:.6px;color:#8a6a2a;text-transform:uppercase;margin-bottom:3px}
.tour-balao .bts{display:flex;gap:6px;margin-top:10px;align-items:center}
.tour-balao button{border:0;border-radius:10px;padding:8px 12px;font:600 13px 'Segoe UI',sans-serif;cursor:pointer;background:#e7a9c3;color:#2b1020}
.tour-balao button.s{background:#ecdcb8;color:#4a3a10;font-weight:500}
.tour-balao .pu{margin-left:auto;background:none;color:#8a6a2a;font-weight:500;text-decoration:underline}
.tour-balao .seta{position:absolute;width:14px;height:14px;background:#fff6e4;transform:rotate(45deg)}
`;

export function iniciarTour(passos, { aoFim, inicioNumero=1, totalNumero=null } = {}) {
  if (!document.getElementById('tour-css')) { const st = document.createElement('style'); st.id = 'tour-css'; st.textContent = CSS; document.head.appendChild(st); }
  const v = document.createElement('div'); v.className = 'tour-v';
  const foco = document.createElement('div'); foco.className = 'tour-foco pulsa'; const indica=document.createElement('div');indica.className='tour-indica';indica.textContent='➜';const bal = document.createElement('div'); bal.className = 'tour-balao';v.append(foco,indica);document.body.appendChild(v);document.body.appendChild(bal);
  let i = 0, vivo = true;
  const rectDe = (p) => { try { if (typeof p.alvo === 'function') { const r = p.alvo(); return r; } const el = document.querySelector(p.alvo); if (!el) return null; const r = el.getBoundingClientRect(); return r.width || r.height ? { left: r.left, top: r.top, width: r.width, height: r.height } : null; } catch (e) { return null; } };
  function mostrar() {
    if (!vivo) return; const p = passos[i]; if (p.antes) { try { p.antes(); } catch (e) {} }
    setTimeout(() => {
      if (!vivo) return; const r = rectDe(p), W = innerWidth, H = innerHeight;
      if (r) { const m = 6; Object.assign(foco.style, { left: (r.left - m) + 'px', top: (r.top - m) + 'px', width: (r.width + 2 * m) + 'px', height: (r.height + 2 * m) + 'px', display: 'block' });Object.assign(indica.style,{display:'block',left:Math.max(5,r.left-42)+'px',top:Math.max(5,r.top+r.height/2-17)+'px'}); } else {foco.style.display='none';indica.style.display='none';}
      bal.innerHTML = `<b>passo ${i + inicioNumero} de ${totalNumero||passos.length+inicioNumero-1}</b>${p.texto}<div class="bts">${i ? '<button class="s" data-a="volta">Voltar</button>' : ''}<button data-a="prox">${i === passos.length - 1 ? 'Terminar' : 'Próximo'}</button><button class="pu" data-a="pular">pular o tour</button></div><span class="seta"></span>`;
      bal.style.visibility = 'hidden'; bal.style.left = '0px'; bal.style.top = '0px';
      const bw = bal.offsetWidth, bh = bal.offsetHeight, seta = bal.querySelector('.seta'); let x, y;
      if (r) {
        const abaixo = r.top + r.height + 18 + bh < H, acima = r.top - 18 - bh > 0, direita = r.left + r.width + 18 + bw < W;
        if (abaixo) { y = r.top + r.height + 14; x = r.left + r.width / 2 - bw / 2; seta.style.top = '-7px'; seta.style.left = Math.max(12, Math.min(bw - 26, r.left + r.width / 2 - x - 7)) + 'px'; }
        else if (acima) { y = r.top - bh - 14; x = r.left + r.width / 2 - bw / 2; seta.style.bottom = '-7px'; seta.style.left = Math.max(12, Math.min(bw - 26, r.left + r.width / 2 - x - 7)) + 'px'; }
        else if (direita) { x = r.left + r.width + 14; y = r.top + r.height / 2 - bh / 2; seta.style.left = '-7px'; seta.style.top = Math.max(12, Math.min(bh - 26, r.top + r.height / 2 - y - 7)) + 'px'; }
        else { x = r.left - bw - 14; y = r.top + r.height / 2 - bh / 2; seta.style.right = '-7px'; seta.style.top = '20px'; }
      } else { x = W / 2 - bw / 2; y = H / 2 - bh / 2; seta.style.display = 'none'; }
      bal.style.left = Math.max(8, Math.min(W - bw - 8, x)) + 'px'; bal.style.top = Math.max(8, Math.min(H - bh - 8, y)) + 'px'; bal.style.visibility = 'visible';
      bal.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; if (a === 'prox') { if (i >= passos.length - 1) fim(); else { i++; mostrar(); } } else if (a === 'volta') { i = Math.max(0, i - 1); mostrar(); } else fim(); });
    }, p.espera ?? 120);
  }
  function fim() { vivo = false; v.remove(); bal.remove(); window.removeEventListener('keydown', tecla); window.removeEventListener('resize', mostrar); if (aoFim) aoFim(); }
  const tecla = ev => { if (ev.key === 'Escape') fim(); else if (ev.key === 'ArrowRight' || ev.key === 'Enter') { if (i >= passos.length - 1) fim(); else { i++; mostrar(); } } else if (ev.key === 'ArrowLeft') { i = Math.max(0, i - 1); mostrar(); } };
  window.addEventListener('keydown', tecla); window.addEventListener('resize', mostrar); mostrar();
  return { fim };
}
