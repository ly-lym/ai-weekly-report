@echo off
REM AI周报生成器安装脚本 (Windows)
REM 版本: 1.0.0

echo 🔧 安装AI周报生成器 v1.0.0

REM 检查Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo ❌ 需要安装Node.js (^>=16.0.0^)
    exit /b 1
)

REM 检查npm
where npm >nul 2>nul
if errorlevel 1 (
    echo ❌ 需要安装npm
    exit /b 1
)

echo 📥 安装依赖...
npm install --production

echo 🚀 初始化...
node scripts/postinstall.js

echo.
echo 🎉 安装完成！
echo.
echo 使用方式:
echo   weekly-report generate --name "你的名字" --template internet
echo   weekly-report help 查看帮助
echo.
pause
