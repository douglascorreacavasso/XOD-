@echo off
chcp 65001 >nul
title XODO - Extrator e Gerador Automatico de Catalogo 3D
cd /d "%~dp0"

echo ========================================================
echo   XODO - EXTRACAO AUTOMATICA DE DADOS E IMAGENS 3D
echo ========================================================
echo.

:: 1. Verifica Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado. Instale o Node.js para rodar a extracao.
    pause
    exit /b 1
)

:: 2. Cria pastas de destino se nao existirem
set "ASSETS=XODO_Revise_e_Feedback_V2_assets"
if not exist "%ASSETS%\comidas" mkdir "%ASSETS%\comidas"
if not exist "%ASSETS%\itens" mkdir "%ASSETS%\itens"
if not exist "%ASSETS%\evolucoes" mkdir "%ASSETS%\evolucoes"
if not exist "%ASSETS%\comodos" mkdir "%ASSETS%\comodos"
if not exist "%ASSETS%\mundos" mkdir "%ASSETS%\mundos"

:: 3. Grava o extrator temporario via PowerShell (sem bug de parenteses do CMD)
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$code = @'`n" ^
  "import fs from 'fs';`n" ^
  "import path from 'path';`n" ^
  "import { pathToFileURL } from 'url';`n" ^
  "const ASSETS_DIR = path.resolve('XODO_Revise_e_Feedback_V2_assets');`n" ^
  "fs.mkdirSync(ASSETS_DIR, { recursive: true });`n" ^
  "function acharArquivo(nome) {`n" ^
  "  const candidatos = [nome, path.join('js', nome), path.join('src', nome), path.join('src', 'data', nome), path.join('data', nome)];`n" ^
  "  return candidatos.find(p => fs.existsSync(p)) || null;`n" ^
  "}`n" ^
  "async function importarModulo(nomeArquivo) {`n" ^
  "  const caminho = acharArquivo(nomeArquivo);`n" ^
  "  if (!caminho) { console.warn('[AVISO] Arquivo nao encontrado: ' + nomeArquivo); return {}; }`n" ^
  "  console.log(' -> Lendo ' + caminho);`n" ^
  "  return await import(pathToFileURL(path.resolve(caminho)).href);`n" ^
  "}`n" ^
  "async function main() {`n" ^
  "  const modComidas = await importarModulo('comidas.js');`n" ^
  "  const comidas = modComidas.COMIDAS || modComidas.XODO_COMIDAS;`n" ^
  "  if (comidas) {`n" ^
  "    const cats = modComidas.CATEGORIAS_COMIDA || modComidas.XODO_CATEGORIAS || {};`n" ^
  "    fs.writeFileSync(path.join(ASSETS_DIR, 'catalogo_comidas.js'), 'window.XODO_COMIDAS = ' + JSON.stringify(comidas, null, 2) + ';\nwindow.XODO_CATEGORIAS = ' + JSON.stringify(cats, null, 2) + ';\n');`n" ^
  "    console.log('    OK: ' + comidas.length + ' comidas exportadas.');`n" ^
  "  }`n" ^
  "  const modHabitat = await importarModulo('habitat.js');`n" ^
  "  const moveis = modHabitat.MOVEIS || modHabitat.ITENS || modHabitat.XODO_MOVEIS;`n" ^
  "  if (moveis) {`n" ^
  "    const lista = Array.isArray(moveis) ? moveis : Object.entries(moveis).map(([id, v]) => ({ id, ...v }));`n" ^
  "    fs.writeFileSync(path.join(ASSETS_DIR, 'catalogo_moveis.js'), 'window.XODO_MOVEIS = ' + JSON.stringify(lista, null, 2) + ';\n');`n" ^
  "    console.log('    OK: ' + lista.length + ' moveis/itens exportados.');`n" ^
  "  }`n" ^
  "  const modEvo = await importarModulo('evolucoes.js');`n" ^
  "  const formas = modEvo.FORMAS || modEvo.XODO_FORMAS || modEvo.EVOLUCOES;`n" ^
  "  if (formas) {`n" ^
  "    fs.writeFileSync(path.join(ASSETS_DIR, 'catalogo_evolucoes.js'), 'window.XODO_FORMAS = ' + JSON.stringify(formas, null, 2) + ';\n');`n" ^
  "    console.log('    OK: ' + Object.keys(formas).length + ' formas exportadas.');`n" ^
  "  }`n" ^
  "  const modMundos = await importarModulo('mundos.js');`n" ^
  "  const mundos = modMundos.MUNDOS || modMundos.XODO_MUNDOS;`n" ^
  "  if (mundos) {`n" ^
  "    fs.writeFileSync(path.join(ASSETS_DIR, 'catalogo_mundos.js'), 'window.XODO_MUNDOS = ' + JSON.stringify(mundos, null, 2) + ';\n');`n" ^
  "    console.log('    OK: mundos exportados.');`n" ^
  "  }`n" ^
  "  const modComodos = await importarModulo('comodos.js');`n" ^
  "  const comodos = modComodos.COMODOS || modComodos.XODO_COMODOS;`n" ^
  "  if (comodos) {`n" ^
  "    fs.writeFileSync(path.join(ASSETS_DIR, 'catalogo_comodos.js'), 'window.XODO_COMODOS = ' + JSON.stringify(comodos, null, 2) + ';\n');`n" ^
  "    console.log('    OK: comodos exportados.');`n" ^
  "  }`n" ^
  "}`n" ^
  "main().catch(e => { console.error(e); process.exit(1); });`n" ^
  "'@; Set-Content -Path '_temp_extrair.mjs' -Value $code -Encoding UTF8"

:: 4. Executa a extracao e apaga o temporario
echo [1/4] Extraindo dados de comidas, moveis, evolucoes, comodos e mundos...
node "_temp_extrair.mjs"
set "EXTR_ERR=%errorlevel%"
del "_temp_extrair.mjs" >nul 2>nul

if %EXTR_ERR% neq 0 (
    echo [ERRO] Falha ao extrair os dados dos arquivos JS.
    pause
    exit /b 1
)

:: 5. Sobe servidor HTTP local em segundo plano (porta 8765)
echo [2/4] Iniciando servidor local na porta 8765...
start /b "" npx --yes http-server -p 8765 -c-1 --silent

timeout /t 2 /nobreak >nul

:: 6. Abre o capturar_catalogo.html em modo automatico
echo [3/4] Abrindo captura 3D no navegador...
start "" "http://127.0.0.1:8765/capturar_catalogo.html?auto=1"

echo.
echo [4/4] Aguardando os downloads terminarem...
echo       (Clique no botao de gerar no navegador se nao iniciar sozinho.
echo        Quando terminar de baixar os arquivos, volte aqui e aperte qualquer tecla.)
pause >nul

:: 7. Organiza imagens baixadas na pasta Downloads para dentro do projeto
echo Organizando arquivos baixados...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$dl = [Environment]::GetFolderPath('UserProfile') + '\Downloads'; " ^
  "$dest = '%CD%\%ASSETS%'; " ^
  "Get-ChildItem -Path $dl -Filter 'xodo_*.png' -ErrorAction SilentlyContinue | ForEach-Object { " ^
  "  $n = $_.Name -replace '^xodo_',''; " ^
  "  if ($n -like 'comida_*') { Move-Item $_.FullName ($dest + '\comidas\' + ($n -replace '^comida_','')) -Force } " ^
  "  elseif ($n -like 'item_*' -or $n -like 'movel_*') { Move-Item $_.FullName ($dest + '\itens\' + ($n -replace '^(item|movel)_','')) -Force } " ^
  "  elseif ($n -like 'evo_*') { Move-Item $_.FullName ($dest + '\evolucoes\' + ($n -replace '^evo_','')) -Force } " ^
  "  elseif ($n -like 'sala_*') { Move-Item $_.FullName ($dest + '\comodos\' + $n) -Force } " ^
  "  elseif ($n -like 'mundo_*') { Move-Item $_.FullName ($dest + '\mundos\' + ($n -replace '^mundo_','')) -Force } " ^
  "}"

:: Encerra o servidor HTTP da porta 8765
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8765" ^| find "LISTENING"') do taskkill /f /pid %%a >nul 2>nul

echo.
echo ========================================================
echo   CONCLUIDO! Abrindo XODO_Revise_e_Feedback_V2.html...
echo ========================================================
start "" "XODO_Revise_e_Feedback_V2.html"
pause