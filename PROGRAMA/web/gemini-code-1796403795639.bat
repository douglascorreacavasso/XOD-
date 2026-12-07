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

:: 3. Extrai dados dos arquivos JS do jogo para catalogo_*.js
echo [1/4] Extraindo dados de comidas, moveis, evolucoes, comodos e mundos...
node extrair_catalogos.mjs
if %errorlevel% neq 0 (
    echo [ERRO] Falha ao extrair os dados dos arquivos JS.
    pause
    exit /b 1
)

:: 4. Sobe servidor HTTP local em segundo plano (porta 8765)
echo [2/4] Iniciando servidor local na porta 8765...
start /b "" npx --yes http-server -p 8765 -c-1 --silent

timeout /t 2 /nobreak >nul

:: 5. Abre o capturar_catalogo.html em modo automatico
echo [3/4] Abrindo captura 3D no navegador...
start "" "http://127.0.0.1:8765/capturar_catalogo.html?auto=1"

echo.
echo [4/4] Aguardando os downloads terminarem...
echo       (Quando o navegador terminar de baixar os PNGs ou ZIP, pressione qualquer tecla)
pause >nul

:: 6. Organiza imagens baixadas na pasta Downloads para dentro do projeto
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