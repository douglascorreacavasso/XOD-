"""Build verified static XODÓ V7 into a new output folder; no destructive cleanup or external common-tree mutation."""
from pathlib import Path
import argparse,hashlib,json,re,shutil,subprocess
p=argparse.ArgumentParser();p.add_argument('--source',required=True);p.add_argument('--output',required=True);a=p.parse_args();S=Path(a.source).resolve(strict=True);O=Path(a.output).resolve();W=S/'PROGRAMA/web';C=S/'CELULAR';D=O/'CELULAR';assert W.is_dir() and C.is_dir() and (C/'nucleo').is_dir() and (S/'index.html').is_file();assert not O.exists() and O!=S and S not in O.parents,'Output must be new and outside source checkout'
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
# Copy only files from tracked source/runtime, preserve authored static common runtime and original icons exactly.
O.mkdir();D.mkdir()
def copyf(src,dst):assert src.is_file() and src.resolve().is_relative_to(S);dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
for f in sorted(W.iterdir()):
 if not f.is_file() or '.antes_' in f.name or f.name.endswith('.bak') or f.name.startswith('gemini-code-'):continue
 if f.suffix.lower() in ['.js','.mjs','.html','.css']:
  t=f.read_text(encoding='utf-8-sig');t=t.replace("'/nucleo/","'./nucleo/").replace('"/nucleo/','"./nucleo/').replace('`/nucleo/','`./nucleo/')
  if f.name=='index.html':t=t.replace('<meta name="viewport" content="width=device-width, initial-scale=1">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#1d1d28">\n<link rel="manifest" href="manifest.webmanifest">')
  # Byte-pinned scripts contain no absolute common paths and do not need text transformation.
  if f.name in ['cain-corpos-planner.js','cain-corpos-v7.js','corpos_v2.js']:assert not any(x in t for x in ["'/nucleo/",'"/nucleo/','`/nucleo/']);copyf(f,D/f.name)
  else:(D/f.name).write_text(t,encoding='utf8',newline='')
 else:copyf(f,D/f.name)
for f in sorted((W/'v7').iterdir()):
 if f.is_file() and f.suffix in ['.mjs','.html']:copyf(f,D/'v7'/f.name)
for sub in ['assets']:
 for f in (W/sub).rglob('*'):
  if f.is_file():copyf(f,D/sub/f.relative_to(W/sub))
for f in (C/'nucleo').rglob('*'):
 if f.is_file():copyf(f,D/'nucleo'/f.relative_to(C/'nucleo'))
for name in ['manifest.webmanifest','INICIAR_CELULAR.bat','LEIA-ME.txt','icone.ico']:
 if (C/name).exists():copyf(C/name,D/name)
# Existing common module already contains the fallback; never duplicate it.
api=(D/'nucleo/aprendizado.js').read_text(encoding='utf8');assert api.count('async function _apiLocal(')==1 and api.count('export async function api(')==1;assert sha(D/'icone.ico')==sha(C/'icone.ico');assert sha(D/'corpos_v2.js')==sha(W/'corpos_v2.js');assert sha(D/'cain-corpos-planner.js')==sha(W/'cain-corpos-planner.js')
# Preload list from this exact staging. Maintain root visual and redirect/query, disable stale force-cache.
files=[]
for f in D.rglob('*'):
 if f.is_file():
  rel=f.relative_to(O).as_posix();ext=f.suffix.lower();
  if 'Revise_e_Feedback' in f.name or 'capturar_catalogo' in f.name:continue
  if ext in ['.js','.mjs','.css','.webmanifest'] or ('/assets/' in rel and ext in ['.png','.jpg','.jpeg','.webp','.glb']):files.append([rel,f.stat().st_size])
files.sort(key=lambda x:(not x[0].endswith(('.js','.mjs')),x[0]));root=(S/'index.html').read_text(encoding='utf-8-sig');root,n=re.subn(r'const ARQS = .*?;\n',lambda _: 'const ARQS = '+json.dumps(files,ensure_ascii=False)+';\n',root,count=1);assert n==1;assert "location.replace('CELULAR/index.html' + location.search)" in root;root=root.replace("cache: 'force-cache'","cache: 'no-cache'");(O/'index.html').write_text(root,encoding='utf8',newline='')
manifest={f.relative_to(O).as_posix():sha(f) for f in O.rglob('*') if f.is_file()};(O.parent/(O.name+'-manifest.json')).write_text(json.dumps(manifest,indent=2),encoding='utf8');print(json.dumps({'files':len(manifest),'preload_files':len(files),'icon':sha(D/'icone.ico'),'catalog':sha(D/'corpos_v2.js'),'bundle':sha(D/'cain-corpos-planner.js'),'entry_sha':manifest['index.html']},indent=2))
