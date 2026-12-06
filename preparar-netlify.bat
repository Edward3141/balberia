@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title El Menol Barber Shop - Preparacion para Netlify

set "LOG=%~dp0preparar-netlify-log.txt"
>"%LOG%" echo EL MENOL BARBER SHOP - LOG DE PREPARACION
>>"%LOG%" echo Fecha: %date% %time%

echo.
echo ================================================
echo   EL MENOL BARBER SHOP - PREPARAR NETLIFY
echo ================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto NODE_ERROR
where npm >nul 2>nul
if errorlevel 1 goto NPM_ERROR

for /f "tokens=1 delims=v" %%V in ('node --version') do set "NODEVER=%%V"
echo Node detectado:>>"%LOG%"
node --version >>"%LOG%" 2>&1
npm --version >>"%LOG%" 2>&1

 echo [1/4] Comprobando version de Node.js...
node -e "const v=+process.versions.node.split('.')[0]; if(v<20){console.error('Se requiere Node.js 20 o superior.');process.exit(1)}" >>"%LOG%" 2>&1
if errorlevel 1 goto NODE_VERSION_ERROR

if not exist ".env" (
  copy /y ".env.example" ".env" >>"%LOG%" 2>&1
  if errorlevel 1 goto ENV_ERROR
)

echo [2/4] Instalando dependencias. Esto puede tardar varios minutos...
echo npm install>>"%LOG%"
npm install --no-audit --no-fund >>"%LOG%" 2>&1
if errorlevel 1 goto INSTALL_ERROR

echo [3/4] Ejecutando pruebas del chatbot...
npm test >>"%LOG%" 2>&1
if errorlevel 1 goto TEST_ERROR

echo [4/4] Compilando la aplicacion para Netlify...
npm run build >>"%LOG%" 2>&1
if errorlevel 1 goto BUILD_ERROR

if not exist "dist\index.html" goto DIST_ERROR

echo.
echo ================================================
echo   PREPARACION COMPLETADA
 echo   La carpeta dist esta lista para Netlify.
echo ================================================
echo.
echo Abre https://app.netlify.com/drop y arrastra la carpeta dist.
echo Log guardado en: %LOG%
pause
exit /b 0

:NODE_ERROR
echo ERROR: No se encontro Node.js. Instala Node.js 20 LTS o superior desde https://nodejs.org/
>>"%LOG%" echo ERROR: node no esta instalado o no esta en PATH.
goto FAIL
:NPM_ERROR
echo ERROR: No se encontro npm. Reinstala Node.js 20 LTS desde https://nodejs.org/ y reinicia Windows.
>>"%LOG%" echo ERROR: npm no esta en PATH.
goto FAIL
:NODE_VERSION_ERROR
echo ERROR: Tu Node.js es antiguo. Instala Node.js 20 LTS o superior.
goto FAIL
:ENV_ERROR
echo ERROR: No se pudo crear .env desde .env.example.
goto FAIL
:INSTALL_ERROR
echo ERROR: No se pudieron descargar las dependencias. Revisa Internet y abre el log.
echo Si el log muestra EAI_AGAIN, ENOTFOUND o ETIMEDOUT, la conexion al registro npm fallo.
goto FAIL
:TEST_ERROR
echo ERROR: Fallaron las pruebas. Revisa el log.
goto FAIL
:BUILD_ERROR
echo ERROR: Fallo la compilacion. No subas dist.
goto FAIL
:DIST_ERROR
echo ERROR: La compilacion no genero dist\index.html. No subas el proyecto aun.
goto FAIL
:FAIL
echo.
echo No se publico nada. Envia el archivo preparar-netlify-log.txt para corregir el error.
echo Log: %LOG%
pause
exit /b 1
