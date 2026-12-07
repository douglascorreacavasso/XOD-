# gerar_index_github.py — escreve o index.html da RAIZ do projeto XODÓ (o que o GitHub Pages abre).
# Ele mostra a tela de carregamento (bolinha girando + %), baixa os arquivos do jogo para o cache do navegador
# e então abre CELULAR/index.html (o mesmo jogo serve para celular e computador).
# Chamado no fim do build_celular.py. Autoria: infraestrutura do assistente de código (Claude), 07/12/2026, a pedido do doug.
import json, os, sys
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CEL = os.path.join(RAIZ, 'CELULAR')
lista = []
for base, _, arqs in os.walk(CEL):
    for a in arqs:
        caminho = os.path.join(base, a); rel = os.path.relpath(caminho, RAIZ).replace(os.sep, '/')
        if a.endswith(('.js', '.css', '.webmanifest')) or ('/assets/' in rel and a.endswith(('.png', '.jpg', '.webp', '.glb'))):
            if 'Revise_e_Feedback' in a or 'capturar_catalogo' in a: continue
            lista.append([rel, os.path.getsize(caminho)])
lista.sort(key=lambda x: (not x[0].endswith('.js'), x[0]))
html = r'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1d1d28">
<title>XODÓ — bichinho virtual que evolui</title>
<link rel="icon" href="CELULAR/icone.ico">
<style>
html,body{margin:0;height:100%;background:#1d1d28;color:#efe6f0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.tela{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:20px;box-sizing:border-box}
.bola{width:64px;height:64px;border-radius:50%;border:6px solid #3a3346;border-top-color:#e7a9c3;border-right-color:#9fc6d4;animation:gira 1s linear infinite}
@keyframes gira{to{transform:rotate(360deg)}}
h1{margin:0;font-size:26px;letter-spacing:2px;color:#f3d6e4}
.pct{font-size:34px;font-weight:600;color:#f3d6e4}
.barra{width:min(320px,80vw);height:8px;border-radius:4px;background:#3a3346;overflow:hidden}
.barra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e7a9c3,#9fc6d4);transition:width .2s}
.sub{font-size:13px;color:#b9aec0;max-width:420px;line-height:1.5}
a{color:#9fc6d4}
</style>
</head>
<body>
<div class="tela">
  <div class="bola"></div>
  <h1>✦ XODÓ</h1>
  <div class="pct" id="pct">0%</div>
  <div class="barra"><i id="barra"></i></div>
  <div class="sub" id="sub">Carregando o quartinho 3D…</div>
  <div class="sub">Funciona no celular e no computador. Para jogar sem internet no PC: baixe o projeto e abra <b>INICIAR_XODO.bat</b>.</div>
</div>
<script>
const ARQS = __LISTA__;
const total = ARQS.reduce((a, b) => a + b[1], 0) || 1;
let feito = 0, i = 0;
const mostra = () => { const p = Math.min(100, Math.round(feito / total * 100)); document.getElementById('pct').textContent = p + '%'; document.getElementById('barra').style.width = p + '%'; };
async function baixar(a) { try { const r = await fetch(a[0], { cache: 'force-cache' }); await r.arrayBuffer(); } catch (e) {} feito += a[1]; mostra(); }
async function trabalhador() { while (i < ARQS.length) { const a = ARQS[i++]; await baixar(a); } }
if (location.protocol === 'file:') {
  document.getElementById('sub').innerHTML = 'Aberto direto do arquivo, o navegador bloqueia o jogo. Feche esta página e abra <b>INICIAR_XODO.bat</b> (dois cliques).';
  document.querySelector('.bola').style.display = 'none';
} else {
  Promise.all(Array.from({ length: 6 }, trabalhador)).then(() => { feito = total; mostra(); document.getElementById('sub').textContent = 'Pronto!'; setTimeout(() => location.replace('CELULAR/index.html' + location.search), 250); });
}
</script>
</body>
</html>
'''.replace('__LISTA__', json.dumps(lista, ensure_ascii=False))
open(os.path.join(RAIZ, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
print(f'index.html da raiz: {len(lista)} arquivos, {sum(x[1] for x in lista)/1e6:.1f} MB para pré-carregar')
