@echo off
cd /d "%~dp0"
echo VeloRent - pornire site local...
echo Deschide in browser: http://localhost:5500
start http://localhost:5500
npx --yes serve -l 5500 .
