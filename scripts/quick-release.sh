#!/bin/bash

# AI周报生成器 - 一键发布脚本 (Linux/macOS)

echo "========================================"
echo " AI周报生成器 v1.0.0 发布脚本"
echo "========================================"
echo ""

# 检查当前目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    echo "当前目录：$(pwd)"
    exit 1
fi

echo "✅ 项目目录正确"
echo ""

# 显示发布文件
echo "📁 发布文件清单："
echo ""
ls -la release/
echo ""
ls -la release/ai-weekly-report/
echo ""

# 显示压缩包信息
if [ -f "ai-weekly-report-v1.0.0.zip" ]; then
    echo "📦 压缩包已创建：ai-weekly-report-v1.0.0.zip"
    size=$(stat -f%z "ai-weekly-report-v1.0.0.zip" 2>/dev/null || stat -c%s "ai-weekly-report-v1.0.0.zip")
    sizeKB=$((size / 1024))
    echo "    大小：${sizeKB} KB"
else
    echo "⚠️  压缩包不存在，正在创建..."
    zip -r "ai-weekly-report-v1.0.0.zip" release/ > /dev/null 2>&1
    if [ -f "ai-weekly-report-v1.0.0.zip" ]; then
        echo "✅ 压缩包创建成功"
    else
        echo "❌ 压缩包创建失败"
    fi
fi

echo ""
echo "========================================"
echo " 🚀 GitHub Release 创建指南"
echo "========================================"
echo ""
echo "请按照以下步骤创建GitHub Release："
echo ""
echo "1. 登录GitHub (https://github.com)"
echo "2. 进入你的仓库页面"
echo "3. 点击 'Releases' 标签"
echo "4. 点击 'Draft a new release'"
echo ""
echo "5. 填写Release信息："
echo "   • Tag version: v1.0.0"
echo "   • Release title: AI周报生成器 v1.0.0"
echo "   • Description: 复制 RELEASE_v1.0.0.md 内容"
echo ""
echo "6. 上传以下文件："
echo "   • ai-weekly-report-v1.0.0.zip"
echo "   • release/install.sh"
echo "   • release/install.bat"
echo "   • release/RELEASE_NOTES.md"
echo "   • release/RELEASE_v1.0.0.md"
echo ""
echo "7. 点击 'Publish release'"
echo ""
echo "========================================"
echo " 📁 需要上传的文件位置："
echo "========================================"
echo ""
echo "1. 压缩包：$(pwd)/ai-weekly-report-v1.0.0.zip"
echo "2. 安装脚本：$(pwd)/release/install.sh"
echo "3. Windows安装脚本：$(pwd)/release/install.bat"
echo "4. 发布说明：$(pwd)/release/RELEASE_NOTES.md"
echo "5. 详细文档：$(pwd)/release/RELEASE_v1.0.0.md"
echo "6. 应用文件：$(pwd)/release/ai-weekly-report/"
echo ""
echo "========================================"
echo " 🔗 发布后链接格式："
echo "========================================"
echo ""
echo "安装脚本链接："
echo "https://github.com/yourusername/ai-weekly-report/releases/download/v1.0.0/install.sh"
echo "https://github.com/yourusername/ai-weekly-report/releases/download/v1.0.0/install.bat"
echo ""
echo "压缩包链接："
echo "https://github.com/yourusername/ai-weekly-report/releases/download/v1.0.0/ai-weekly-report-v1.0.0.zip"
echo ""
echo "Release页面："
echo "https://github.com/yourusername/ai-weekly-report/releases/tag/v1.0.0"
echo ""
echo "========================================"
echo " 🎯 快速测试命令："
echo "========================================"
echo ""
echo "# 下载安装脚本"
echo "curl -O https://github.com/yourusername/ai-weekly-report/releases/download/v1.0.0/install.sh"
echo "chmod +x install.sh"
echo ""
echo "# 运行安装"
echo "./install.sh"
echo ""
echo "# 测试功能"
echo "weekly-report generate --name '测试用户' --template internet"
echo ""
echo "========================================"
echo " 📢 发布通知模板："
echo "========================================"
echo ""
echo "主题：🎉 AI周报生成器 v1.0.0 正式发布！"
echo ""
echo "内容："
echo "大家好！"
echo ""
echo "我很高兴地宣布，AI周报生成器 v1.0.0 正式发布了！"
echo ""
echo "🎯 主要功能："
echo "• 快速生成专业周报"
echo "• 5个行业模板（互联网、销售、教育、行政、技术）"
echo "• 交互式命令行界面"
echo "• 批量生成支持"
echo "• 完整的部署方案"
echo ""
echo "🚀 快速开始："
echo "curl -O https://github.com/yourusername/ai-weekly-report/releases/download/v1.0.0/install.sh"
echo "chmod +x install.sh"
echo "./install.sh"
echo ""
echo "📦 下载地址："
echo "https://github.com/yourusername/ai-weekly-report/releases/tag/v1.0.0"
echo ""
echo "🤝 反馈和支持："
echo "• 问题报告：GitHub Issues"
echo "• 功能建议：GitHub Discussions"
echo ""
echo "感谢大家的支持！"
echo ""
echo "刘玉蒙"
echo ""
echo "========================================"
echo " 🎉 发布准备完成！"
echo "========================================"
echo ""
echo "所有发布材料已准备就绪。"
echo "现在可以开始创建GitHub Release了！"
echo ""
read -p "按回车键查看详细指南，或按Ctrl+C退出..."

# 打开详细指南
if [ -f "GITHUB_RELEASE_GUIDE.md" ]; then
    echo ""
    echo "正在打开详细发布指南..."
    if command -v xdg-open > /dev/null; then
        xdg-open "GITHUB_RELEASE_GUIDE.md"
    elif command -v open > /dev/null; then
        open "GITHUB_RELEASE_GUIDE.md"
    else
        echo "无法自动打开文件，请手动打开：GITHUB_RELEASE_GUIDE.md"
    fi
else
    echo ""
    echo "详细指南文件不存在：GITHUB_RELEASE_GUIDE.md"
fi

echo ""
echo "祝发布顺利！🎊"