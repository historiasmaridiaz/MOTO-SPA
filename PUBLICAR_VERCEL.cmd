@echo off
setlocal
cd /d "%~dp0"
node scripts\deploy-vercel.js
if errorlevel 1 echo No se completo el despliegue. Revisa el mensaje anterior.
pause
