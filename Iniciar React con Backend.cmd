@echo off
setlocal
cd /d "%~dp0"
echo Abre primero ..\grano-backend\Iniciar Backend PostgreSQL.cmd y deja sus ventanas abiertas.
echo Este acceso inicia React conectado a las cuatro APIs y PostgreSQL.
echo Para detener React, pulsa Ctrl+C en esta ventana.
call "%~dp0Iniciar Grano.cmd" --backend
exit /b %errorlevel%
