@echo off
echo ========================================
echo  AI周报生成器 - GitHub上传助手
echo ========================================
echo.

echo 📅 当前时间: %date% %time%
echo 📁 项目目录: %CD%
echo.

REM 检查Git是否安装
where git >nul 2>nul
if errorlevel 1 (
    echo ❌ Git未安装，请先安装Git
    echo 下载地址: https://git-scm.com/downloads
    echo.
    echo 或者使用网页上传方式
    goto web_upload
)

echo ✅ Git已安装
echo.

:menu
echo 请选择上传方式:
echo.
echo 1. 使用Git命令行上传 (推荐)
echo 2. 使用网页上传 (最简单)
echo 3. 查看详细指南
echo 4. 退出
echo.

set /p choice=请输入选择 (1-4): 

if "%choice%"=="1" goto git_upload
if "%choice%"=="2" goto web_upload
if "%choice%"=="3" goto show_guide
if "%choice%"=="4" goto exit
echo 无效选择，请重新输入
goto menu

:git_upload
echo.
echo 🚀 开始Git命令行上传
echo.

REM 检查是否在Git仓库中
if exist ".git" (
    echo ✅ 已经是Git仓库
) else (
    echo 🔧 初始化Git仓库...
    git init
    if errorlevel 1 (
        echo ❌ Git初始化失败
        goto error
    )
    echo ✅ Git仓库初始化成功
)

echo 📝 添加文件到Git...
git add .
if errorlevel 1 (
    echo ❌ 添加文件失败
    goto error
)
echo ✅ 文件添加成功

echo 💾 提交更改...
git commit -m "feat: 初始版本 v1.0.0 - AI周报生成器"
if errorlevel 1 (
    echo ❌ 提交失败
    goto error
)
echo ✅ 提交成功

echo.
echo 🌐 设置远程仓库
echo 请确保已经创建GitHub仓库: https://github.com/ly-lym/ai-weekly-report
echo.
set /p repo_url=请输入GitHub仓库URL (例如: https://github.com/ly-lym/ai-weekly-report.git): 

if "%repo_url%"=="" (
    echo ❌ 未输入仓库URL
    goto error
)

echo 🔗 添加远程仓库...
git remote add origin "%repo_url%"
if errorlevel 1 (
    echo ⚠️  远程仓库可能已存在，尝试更新...
    git remote set-url origin "%repo_url%"
    if errorlevel 1 (
        echo ❌ 设置远程仓库失败
        goto error
    )
)
echo ✅ 远程仓库设置成功

echo 🚀 推送代码到GitHub...
git branch -M main
git push -u origin main
if errorlevel 1 (
    echo ❌ 推送失败，请检查网络和权限
    echo.
    echo 可能的解决方案:
    echo 1. 确认仓库URL正确
    echo 2. 确认有写入权限
    echo 3. 尝试: git push -f origin main (强制推送)
    goto error
)

echo.
echo 🎉 Git上传完成！
echo 📊 仓库地址: %repo_url%
echo.
goto create_release

:web_upload
echo.
echo 🌐 网页上传方式
echo.
echo 请按照以下步骤操作:
echo.
echo 1. 访问: https://github.com/ly-lym/ai-weekly-report
echo    如果仓库不存在，先创建: https://github.com/new
echo    仓库名: ai-weekly-report
echo    描述: AI周报生成器 - 快速生成专业周报的命令行工具
echo.
echo 2. 在仓库页面点击 "Add file" → "Upload files"
echo.
echo 3. 选择以下目录中的所有文件:
echo    %CD%
echo.
echo 4. 提交更改
echo.
echo 5. 创建Release (按照指南操作)
echo.
goto create_release

:show_guide
echo.
echo 📖 打开详细指南...
if exist "UPLOAD_TO_GITHUB.md" (
    start "" "UPLOAD_TO_GITHUB.md"
) else (
    echo 详细指南文件不存在
)
echo.
goto menu

:create_release
echo.
echo ========================================
echo  🎯 下一步：创建GitHub Release
echo ========================================
echo.
echo 请按照以下步骤创建Release:
echo.
echo 1. 访问仓库: https://github.com/ly-lym/ai-weekly-report
echo 2. 点击 "Releases" 标签
echo 3. 点击 "Draft a new release"
echo.
echo 4. 填写信息:
echo    • Tag version: v1.0.0
echo    • Release title: AI周报生成器 v1.0.0
echo    • Description: 复制 RELEASE_v1.0.0.md 内容
echo.
echo 5. 上传文件:
echo    • ai-weekly-report-v1.0.0.zip
echo    • release/install.sh
echo    • release/install.bat
echo    • release/RELEASE_NOTES.md
echo    • release/RELEASE_v1.0.0.md
echo.
echo 6. 点击 "Publish release"
echo.
echo 📁 文件位置:
echo • 压缩包: %CD%\ai-weekly-report-v1.0.0.zip
echo • 安装脚本: %CD%\release\install.sh
echo • Windows脚本: %CD%\release\install.bat
echo • 发布说明: %CD%\release\RELEASE_NOTES.md
echo • 详细文档: %CD%\release\RELEASE_v1.0.0.md
echo.
goto success

:error
echo.
echo ❌ 上传过程中出现错误
echo 请检查:
echo 1. 网络连接
echo 2. Git配置
echo 3. GitHub权限
echo 4. 按照 UPLOAD_TO_GITHUB.md 指南操作
echo.
pause
goto exit

:success
echo 🎉 所有上传指南已提供！
echo.
echo 📊 发布后链接:
echo • 安装脚本: https://github.com/ly-lym/ai-weekly-report/releases/download/v1.0.0/install.sh
echo • Release页面: https://github.com/ly-lym/ai-weekly-report/releases/tag/v1.0.0
echo.
echo 📢 发布后请:
echo 1. 测试下载链接
echo 2. 更新README.md
echo 3. 开始市场验证
echo.
echo 祝发布顺利！🚀
pause
goto exit

:exit
echo.
echo 👋 退出上传助手
pause