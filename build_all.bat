@echo off
setlocal
cd /d "%~dp0"

echo [1/2] Running Naag static site generators...
"D:\Naag_language\bin\nvm.exe" "D:\AR_Labs_Site\build_ar_labs.ng"
if %ERRORLEVEL% neq 0 (
    echo Naag site build failed!
    exit /b %ERRORLEVEL%
)
"D:\Naag_language\bin\nvm.exe" "D:\AR_Labs_Site\build_docs.ng"
if %ERRORLEVEL% neq 0 (
    echo Naag docs build failed!
    exit /b %ERRORLEVEL%
)

echo [2/2] Generating PDF Manual via headless Microsoft Edge...
set "EDGE_EXE=C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE_EXE%" set "EDGE_EXE=C:\Program Files\Microsoft\Edge\Application\msedge.exe"

if not exist "%EDGE_EXE%" (
    echo [ERROR] Microsoft Edge not found for PDF generation!
    exit /b 1
)

"%EDGE_EXE%" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="D:\AR_Labs_Site\dist\assets\Naag_Documentation_v1.0.pdf" "file:///D:/AR_Labs_Site/dist/docs_print.html"
if %ERRORLEVEL% neq 0 (
    echo PDF generation failed!
    exit /b %ERRORLEVEL%
)

echo Build complete: D:\AR_Labs_Site\dist\
