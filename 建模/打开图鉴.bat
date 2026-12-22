@echo off
chcp 65001 >nul
title 群英列传 - 角色图鉴
echo.
echo  ============================================
echo   群英列传 · 角色图鉴 一键启动
echo  ============================================
echo.

rem 切到脚本所在目录的上一级（= 群雄列传 文件夹）
cd /d "%~dp0.."

rem —— 探测可用的 Python ——
set "PYCMD="

rem 1) 优先用 WorkBuddy 自带 Python（已知可用，避免微软商店占位符）
if exist "%USERPROFILE%\.workbuddy\binaries\python\versions\3.13.12\python.exe" (
  set "PYCMD=%USERPROFILE%\.workbuddy\binaries\python\versions\3.13.12\python.exe"
)

rem 2) 否则尝试系统 python（排除 WindowsApps 商店占位符）
if not defined PYCMD (
  for /f "delims=" %%i in ('where python 2^>nul') do (
    echo %%i | findstr /i "WindowsApps" >nul
    if errorlevel 1 (
      if not defined PYCMD set "PYCMD=%%i"
    )
  )
)

rem 3) 再试 py / python3
if not defined PYCMD ( where py >nul 2>nul && set "PYCMD=py" )
if not defined PYCMD ( where python3 >nul 2>nul && set "PYCMD=python3" )

if not defined PYCMD (
  echo  [错误] 未找到可用的 Python，无法启动本地服务器。
  echo.
  echo  请安装 Python：https://www.python.org/downloads/
  echo  安装时务必勾选 "Add Python to PATH"。
  echo.
  pause
  exit /b 1
)

echo  使用 Python：%PYCMD%
echo  正在启动本地服务器（端口 8123）...
echo.

rem 启动服务器（最小化窗口）
start "群英列传-图鉴服务器" /min "%PYCMD%" -m http.server 8123

rem 等服务器起来
timeout /t 2 /nobreak >nul

rem 打开图鉴页
start "" "http://localhost:8123/建模/角色图鉴.html"

echo.
echo  ============================================
echo   图鉴页已打开！
echo   若浏览器未自动弹出，请手动访问：
echo   http://localhost:8123/建模/角色图鉴.html
echo.
echo   关闭服务器：找到标题为
echo   「群英列传-图鉴服务器」的小窗口并关闭即可。
echo  ============================================
echo.
pause
