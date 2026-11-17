@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   拉取网站统计数据 (GA4 + Google Search Console)
echo ============================================
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 scripts\fetch_analytics.py %*
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  python scripts\fetch_analytics.py %*
  goto :end
)
echo [!] 未找到 Python。请安装 Python 3 后重试，或运行：
echo     pip install google-analytics-data google-api-python-client
:end
echo.
pause
