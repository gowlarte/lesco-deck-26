@echo off
rem ---------------------------------------------------------------------------
rem  Abre o editor do portfolio de obras.
rem  Sem acentos de proposito - o console do Windows nao le UTF-8 por padrao.
rem
rem  Enquanto esta janela preta estiver aberta, o editor funciona. Fechou,
rem  parou - e a apresentacao continua abrindo normalmente, com o que foi
rem  salvo ate ali.
rem ---------------------------------------------------------------------------

title Editor do portfolio - Lesco
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   O Node.js nao foi encontrado nesta maquina.
  echo   Instale em https://nodejs.org e execute este arquivo de novo.
  echo.
  pause
  exit /b 1
)

where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo.
  echo   ATENCAO: o ffmpeg nao foi encontrado no PATH.
  echo.
  echo   O editor abre e deixa mexer no texto, mas nao consegue converter
  echo   foto nem video - ou seja, nao da para acrescentar obra nova.
  echo.
  echo   Instale em https://ffmpeg.org/download.html
  echo.
  pause
)

node tools\editor-portfolio.js 4322
pause
