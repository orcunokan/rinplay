@echo off
setlocal DisableDelayedExpansion
set "NoDefaultCurrentDirectoryInExePath=1"
if not exist "%~dp0RINPLAY.PAKET" goto missing
echo RinPlay - Codex ve Claude Code icin yerel komut baglantilari
echo Yalnizca inceleme icin baglanti gerekmiyor. BASLA.txt dosyasina bak.
echo Oyun klasoru: "%~dp0.."
echo Yalniz eksik .agents ve .claude rinplay becerileri eklenir.
node.exe "%~dp0studio\bagla.mjs" --ekle
if errorlevel 1 goto failed
echo Yeni sohbet ac ve RinPlay yaz.
if not defined RINPLAY_TEST pause
exit /b 0
:missing
echo Tasimaya hazir RinPlay paketini kullan.
goto end
:failed
echo Baglanti tamamlanamadi. Node.js kurulumunu ve BASLA.txt dosyasini kontrol et.
:end
if not defined RINPLAY_TEST pause
exit /b 1
