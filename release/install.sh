#!/bin/bash

# AI周报生成器安装脚本
# 版本: 1.0.0

echo "🔧 安装AI周报生成器 v1.0.0"

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 需要安装Node.js (>=16.0.0)"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo "❌ 需要安装npm"
    exit 1
fi

echo "📥 安装依赖..."
npm install --production

echo "🚀 初始化..."
node scripts/postinstall.js

echo ""
echo "🎉 安装完成！"
echo ""
echo "使用方式:"
echo "  weekly-report generate --name "你的名字" --template internet"
echo "  weekly-report help 查看帮助"
echo ""
