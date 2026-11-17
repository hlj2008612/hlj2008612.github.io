@echo off
chcp 65001 >nul
setlocal

REM ============================================================
REM  Door 网站 + 内容管理后台 一键启动（Windows）
REM  双击本文件即可：启动本地站点，并自动打开前台与后台。
REM  停止服务：关闭弹出的 "Door 本地服务器" 窗口，或按 Ctrl+C。
REM ============================================================

cd /d "%~dp0"

set "HUGO=.cache\hugo\v0.163.3\win32-x64\hugo.exe"

echo.
echo ============================================================
echo   Door 网站 + 内容管理后台
echo ============================================================
echo.

REM 检查内置 Hugo 是否存在
if not exist "%HUGO%" (
  echo [错误] 未找到内置 Hugo: %HUGO%
  echo 请确认 .cache 目录随项目一起复制。
  echo.
  pause
  exit /b 1
)

REM 自动挑选一个空闲端口（1313 被占用则依次尝试 1314-1316）
set "PORT="
for %%P in (1313 1314 1315 1316) do (
  if not defined PORT (
    netstat -ano | findstr /C:":%%P " | findstr /C:"LISTENING" >nul 2>&1
    if errorlevel 1 set "PORT=%%P"
  )
)
if not defined PORT (
  echo [错误] 端口 1313-1316 全部被占用。
  echo 请关闭占用端口的程序，或重启电脑后再试。
  echo.
  pause
  exit /b 1
)

echo [1/3] 正在启动本地服务器 (端口 %PORT%) ...
start "Door 本地服务器" cmd /c ""%~dp0%HUGO%" server --port %PORT% --bind 127.0.0.1 --baseURL "http://127.0.0.1:%PORT%/" --appendPort=false"

echo [2/3] 等待服务器就绪 ...
where curl.exe >nul 2>&1
if errorlevel 1 goto :no_curl

set /a TRIES=0
:waitloop
set /a TRIES+=1
curl.exe -s -o NUL http://127.0.0.1:%PORT%/ && goto :ready
if %TRIES% lss 30 (
  timeout /t 1 /nobreak >nul
  goto :waitloop
)
echo [提示] 等待超时，仍会打开浏览器，请稍后手动刷新页面。
goto :ready

:no_curl
timeout /t 3 /nobreak >nul

:ready
echo [3/3] 正在打开浏览器 ...
start "" "http://127.0.0.1:%PORT%/?edit=1"
start "" "http://127.0.0.1:%PORT%/admin/"

echo.
echo ------------------------------------------------------------
echo   首页(可直接点图换图): http://127.0.0.1:%PORT%/?edit=1
echo   内容后台:            http://127.0.0.1:%PORT%/admin/
echo   普通前台(无编辑框):   http://127.0.0.1:%PORT%/
echo.
echo   换图片最简单：在打开的首页上，点带橙色框的图片就能换，
echo   保存后自动刷新，立刻看到效果。
echo   首次使用：点页面顶部“授权文件夹”，选中含 .git 的根目录。
echo.
echo   后台首次使用（本地编辑）:
echo     1. 用 Edge / Chrome 打开后台地址（不要用 Firefox/Safari）
echo     2. 点击 "Work with Local Repository"
echo     3. 选择本项目的根目录（含 .git 文件夹的那一层）
echo     4. 之后即可编辑产品 / 案例 / 文章并保存到本地文件
echo.
echo   关闭 "Door 本地服务器" 窗口即可停止。
echo ------------------------------------------------------------
echo.
pause
