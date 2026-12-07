@echo off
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
