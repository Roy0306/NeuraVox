@echo off
cd /d "%~dp0"
echo Starting NeuraVox... (put WISPR_API_KEY in .env or set it first if you have a Wispr Flow API key)
where python >nul 2>nul && (python backend\server.py) || (py backend\server.py)
pause
