@echo off
cd /d "%~dp0"
"%USERPROFILE%\.unsloth\node\node.exe" tools\npc-server.cjs
if errorlevel 1 pause
