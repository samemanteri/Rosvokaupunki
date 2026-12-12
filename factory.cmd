@echo off
setlocal
cd /d "%~dp0"
"%USERPROFILE%\.unsloth\node\node.exe" tools\factory.cjs %*
exit /b %errorlevel%
