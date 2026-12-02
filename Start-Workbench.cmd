@echo off
setlocal
pushd "%~dp0"
python "%~dp0tools\preview.py"
popd
pause
endlocal
