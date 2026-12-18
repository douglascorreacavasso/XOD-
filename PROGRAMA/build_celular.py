# -*- coding: utf-8 -*-
"""Monta a VERSÃO PARA CELULAR do XODÓ: uma pasta só, estática (sem servidor), que abre no navegador do celular ou do PC.
Escrito pelo Claude em 01/12/2026. Uso:  python build_celular.py
- copia a tela do XODÓ (web) e as peças comuns (_NUCLEO_ROBOS/web) para a pasta CELULAR deste projeto
- troca os caminhos '/nucleo/...' por caminhos relativos
- no celular não há servidor: o jogo salva no próprio navegador (localStorage) e aprende só na memória
Não apaga nada; recria só a pasta CELULAR (e só dentro dela)."""
import os, re, shutil, sys, json

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(AQUI, 'web')
NUCLEO = next((p for p in (os.path.abspath(os.path.join(AQUI, '..', '..', '_COMUM', '_NUCLEO_ROBOS', 'web')), os.path.abspath(os.path.join(AQUI, '..', '..', '_NUCLEO_ROBOS', 'web'))) if os.path.isdir(p)), os.path.abspath(os.path.join(AQUI, '..', '..', '_COMUM', '_NUCLEO_ROBOS', 'web')))   # 07/12: o núcleo mora em _COMUM
SAIDA = os.path.abspath(os.path.join(AQUI, '..', 'CELULAR'))
assert os.path.isdir(WEB) and os.path.isdir(NUCLEO), (WEB, NUCLEO)

# só estas peças comuns são usadas pelo XODÓ (nada de modelos, nada de ROBOFICINA)
USADOS = ['rosto.js', 'bmo_caras.js', 'emocao.js', 'voz.js', 'conversa.js', 'aprendizado.js', 'pecas.js']   # 07/12: rosto.js importa bmo_caras.js (sem ele o jogo do celular nem abria)

def limpar_pasta_celular():
    if os.path.isdir(SAIDA):
        assert os.path.basename(SAIDA) == 'CELULAR'            # só apaga a própria pasta de saída
        shutil.rmtree(SAIDA)
    os.makedirs(os.path.join(SAIDA, 'nucleo'), exist_ok=True)

def ler(p): return open(p, encoding='utf-8', newline='').read()
def gravar(p, s): os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='').write(s)

FALLBACK = """
// ---- versão celular: sem servidor, o estado fica no próprio navegador (localStorage)
const _apiRede = api;
async function _apiLocal(rota, dados) {
  const chave = 'xodo_' + String((dados && dados.slot) || 'estado').replace(/[^a-z0-9_]/gi, '').slice(0, 40);
  if (rota === '/api/estado/gravar') { try { localStorage.setItem(chave, JSON.stringify(dados.estado)); } catch (e) { throw new Error('o navegador não deixou gravar (espaço cheio ou modo privado)'); } return { gravado: true }; }
  if (rota === '/api/estado/ler') { let t = null; try { t = localStorage.getItem(chave); } catch (e) {} return { estado: t ? JSON.parse(t) : null }; }
  throw new Error('sem servidor (versão celular)');
}
"""

def copiar():
    limpar_pasta_celular()
    for n in sorted(os.listdir(WEB)):
        if '.antes_' in n or n.endswith('.bak') or n.startswith('gemini-code-'): continue          # 07/12: rascunhos soltos não vão para o celular
        origem = os.path.join(WEB, n)
        if not os.path.isfile(origem): continue
        if not n.endswith(('.js', '.html', '.css')):
            shutil.copy(origem, os.path.join(SAIDA, n)); continue          # ícone e outros binários: cópia direta
        s = ler(origem)
        if n.endswith(('.js', '.html')):
            s = s.replace("'/nucleo/", "'./nucleo/").replace('"/nucleo/', '"./nucleo/').replace('`/nucleo/', '`./nucleo/')
        gravar(os.path.join(SAIDA, n), s)
    # V7: módulos opcionais de runtime (não levar testes/histórico ao jogador).
    fonte_v7 = os.path.join(WEB, 'v7')
    if os.path.isdir(fonte_v7):
        for n in sorted(os.listdir(fonte_v7)):
            if n.endswith(('.mjs', '.html')) and os.path.isfile(os.path.join(fonte_v7,n)):
                gravar(os.path.join(SAIDA,'v7',n),ler(os.path.join(fonte_v7,n)))
    # 07/12: imagens do jogo (porta dos mundos, arte das comidas, miniaturas dos 197 corpos). Sem isso o celular ficava sem porta e sem miniaturas.
    if os.path.isdir(os.path.join(WEB, 'assets')): shutil.copytree(os.path.join(WEB, 'assets'), os.path.join(SAIDA, 'assets'))
    # peças comuns
    for n in USADOS:
        s = ler(os.path.join(NUCLEO, n)).replace("'/nucleo/", "'./").replace('"/nucleo/', '"./')
        if n == 'aprendizado.js':
            # a função api passa a tentar a rede e, se não houver servidor, usa o armazenamento do navegador
            s = s.replace('export async function api(rota, dados = {}) {', 'async function api_rede(rota, dados = {}) {', 1)
            s += FALLBACK.replace('const _apiRede = api;\n', '') + """
export async function api(rota, dados = {}) { try { return await api_rede(rota, dados); } catch (e) { return _apiLocal(rota, dados); } }
"""
            s = s.replace("const r = await fetch(rota", "const r = await fetch(rota", 1)
        gravar(os.path.join(SAIDA, 'nucleo', n), s)
    # three.js (módulo + os poucos addons usados)
    for rel in ['vendor/three/three.module.min.js', 'vendor/three/addons/controls/OrbitControls.js', 'vendor/three/addons/environments/RoomEnvironment.js', 'vendor/three/addons/geometries/RoundedBoxGeometry.js', 'vendor/three/addons/utils/BufferGeometryUtils.js', 'vendor/three/LICENSE']:
        src = os.path.join(NUCLEO, *rel.split('/'))
        if os.path.isfile(src): os.makedirs(os.path.dirname(os.path.join(SAIDA, 'nucleo', *rel.split('/'))), exist_ok=True); shutil.copy(src, os.path.join(SAIDA, 'nucleo', *rel.split('/')))
    # importmap relativo
    idx = os.path.join(SAIDA, 'index.html'); h = ler(idx)
    h = h.replace('"three":"./nucleo/vendor/three/three.module.min.js"', '"three":"./nucleo/vendor/three/three.module.min.js"')
    h = h.replace('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#1d1d28">\n<link rel="manifest" href="manifest.webmanifest">')
    gravar(idx, h)
    gravar(os.path.join(SAIDA, 'manifest.webmanifest'), json.dumps({'name': 'XODÓ — bichinho virtual que evolui', 'short_name': 'XODÓ', 'start_url': './index.html', 'display': 'standalone', 'background_color': '#1d1d28', 'theme_color': '#1d1d28', 'lang': 'pt-BR',
                                                                    'icons': [{'src': 'icone.ico', 'sizes': '48x48', 'type': 'image/x-icon'}]}, ensure_ascii=False, indent=1))
    gravar(os.path.join(SAIDA, 'INICIAR_CELULAR.bat'), r'''@echo off
chcp 65001 >nul
rem XODÓ para celular: abre uma página no seu PC que o celular (no mesmo Wi-Fi) consegue abrir.
rem Só serve os arquivos desta pasta (nada é gravado no PC; o jogo salva no próprio celular).
cd /d "%~dp0"
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do set IP=%%a
set IP=%IP: =%
echo.
echo  No celular, abra:  http://%IP%:8860/
echo  No PC, abra:      http://127.0.0.1:8860/
echo  (para fechar, feche esta janela)
echo.
start "" http://127.0.0.1:8860/
python -m http.server 8860 --bind 0.0.0.0
''')
    gravar(os.path.join(SAIDA, 'LEIA-ME.txt'), '''XODÓ para celular — versão que abre no navegador (sem instalar nada)

COMO USAR
1. No PC: dois cliques em INICIAR_CELULAR.bat. Ele mostra o endereço (http://seu-ip:8860/).
2. No celular (no mesmo Wi-Fi): abra esse endereço no navegador. No menu do navegador, "Adicionar à tela inicial".
3. Ou publique esta pasta em qualquer hospedagem de páginas (GitHub Pages): todos os arquivos são estáticos.

O QUE MUDA NO CELULAR
- O jogo salva no próprio navegador do aparelho (se limpar os dados do navegador, ele volta a ser uma cápsula).
- O aprendizado do grafo (E:\\NERAEL_GEP) só existe na versão do PC; no celular ele aprende na memória da sessão.
- Tudo o mais é igual: quarto 3D, mãozinha (segure e solte com o dedo), lâmpada, sujeira, objetos, cardápio, tour guiado, 63 formas.
''')

if __name__ == '__main__':
    copiar()
    n = sum(len(f) for _, _, f in os.walk(SAIDA))
    print(f'CELULAR pronto: {SAIDA} ({n} arquivos)')
    import runpy; runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ferramentas', 'gerar_index_github.py'))   # index.html da raiz (GitHub)
