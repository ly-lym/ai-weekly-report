#!/usr/bin/env node

/**
 * 构建脚本
 * 准备发布包
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const archiver = require('archiver');

console.log('🔨 开始构建AI周报生成器...');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// 创建构建目录
const buildDir = 'dist';
const releaseDir = 'release';

if (fs.existsSync(buildDir)) {
  console.log(`${colors.yellow}清理构建目录...${colors.reset}`);
  fs.rmSync(buildDir, { recursive: true, force: true });
}

if (fs.existsSync(releaseDir)) {
  console.log(`${colors.yellow}清理发布目录...${colors.reset}`);
  fs.rmSync(releaseDir, { recursive: true, force: true });
}

fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(releaseDir, { recursive: true });

console.log(`${colors.green}✅ 创建构建目录${colors.reset}`);

// 复制必要的文件
const filesToCopy = [
  // 源代码
  { src: 'src/', dest: 'dist/src/' },
  { src: 'templates/', dest: 'dist/templates/' },
  { src: 'config/', dest: 'dist/config/' },
  { src: 'docs/', dest: 'dist/docs/' },
  { src: 'scripts/', dest: 'dist/scripts/' },
  
  // 配置文件
  { src: 'package.json', dest: 'dist/package.json' },
  { src: 'README.md', dest: 'dist/README.md' },
  { src: 'LICENSE', dest: 'dist/LICENSE' },
  { src: '.gitignore', dest: 'dist/.gitignore' },
  { src: '.env.example', dest: 'dist/.env.example' },
  
  // 文档
  { src: 'CODEX_DEVELOPMENT_GUIDE.md', dest: 'dist/CODEX_DEVELOPMENT_GUIDE.md' },
  { src: 'START_WITH_CODEX.md', dest: 'dist/START_WITH_CODEX.md' }
];

console.log(`${colors.blue}📁 复制文件...${colors.reset}`);
filesToCopy.forEach(({ src, dest }) => {
  try {
    const srcPath = path.resolve(src);
    const destPath = path.resolve(dest);
    
    if (fs.existsSync(srcPath)) {
      if (fs.statSync(srcPath).isDirectory()) {
        // 复制目录
        copyDir(srcPath, destPath);
        console.log(`  ${colors.green}✅${colors.reset} 目录: ${src} -> ${dest}`);
      } else {
        // 复制文件
        const destDir = path.dirname(destPath);
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true });
        }
        fs.copyFileSync(srcPath, destPath);
        console.log(`  ${colors.green}✅${colors.reset} 文件: ${src} -> ${dest}`);
      }
    } else {
      console.log(`  ${colors.yellow}⚠️${colors.reset} 文件不存在: ${src}`);
    }
  } catch (error) {
    console.log(`  ${colors.red}❌${colors.reset} 复制失败: ${src} -> ${dest} - ${error.message}`);
  }
});

// 复制目录函数
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 清理不需要的文件
console.log(`${colors.blue}🧹 清理文件...${colors.reset}`);
const filesToRemove = [
  'dist/node_modules',
  'dist/.git',
  'dist/.vscode',
  'dist/.idea',
  'dist/logs',
  'dist/reports',
  'dist/data'
];

filesToRemove.forEach(file => {
  const filePath = path.resolve(file);
  if (fs.existsSync(filePath)) {
    try {
      fs.rmSync(filePath, { recursive: true, force: true });
      console.log(`  ${colors.green}✅${colors.reset} 删除: ${file}`);
    } catch (error) {
      console.log(`  ${colors.yellow}⚠️${colors.reset} 无法删除: ${file} - ${error.message}`);
    }
  }
});

// 更新package.json中的路径
console.log(`${colors.blue}📝 更新配置文件...${colors.reset}`);
const packageJsonPath = path.resolve('dist/package.json');
if (fs.existsSync(packageJsonPath)) {
  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    // 更新脚本路径
    packageJson.scripts = {
      "start": "node src/cli/simple-index.js",
      "test": "echo \"运行测试请使用原代码库\"",
      "postinstall": "node scripts/postinstall.js"
    };
    
    // 确保必要的字段
    packageJson.main = "src/cli/simple-index.js";
    packageJson.bin = {
      "weekly-report": "./src/cli/simple-index.js",
      "ai-weekly-report": "./src/cli/simple-index.js"
    };
    
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2), 'utf8');
    console.log(`  ${colors.green}✅${colors.reset} 更新package.json`);
  } catch (error) {
    console.log(`  ${colors.red}❌${colors.reset} 更新package.json失败: ${error.message}`);
  }
}

// 创建压缩包
console.log(`${colors.blue}📦 创建发布包...${colors.reset}`);
const version = require('../package.json').version;
const zipName = `ai-weekly-report-v${version}.zip`;
const tarName = `ai-weekly-report-v${version}.tar.gz`;
const zipPath = path.resolve(releaseDir, zipName);
const tarPath = path.resolve(releaseDir, tarName);

// 创建ZIP包
try {
  const output = fs.createWriteStream(zipPath);
  const archive = archiver('zip', {
    zlib: { level: 9 } // 最高压缩级别
  });
  
  output.on('close', () => {
    const size = (archive.pointer() / 1024 / 1024).toFixed(2);
    console.log(`  ${colors.green}✅${colors.reset} ZIP包创建完成: ${zipName} (${size} MB)`);
  });
  
  archive.on('error', (err) => {
    throw err;
  });
  
  archive.pipe(output);
  archive.directory('dist/', 'ai-weekly-report');
  archive.finalize();
} catch (error) {
  console.log(`  ${colors.red}❌${colors.reset} 创建ZIP包失败: ${error.message}`);
}

// 创建TAR包（Unix-like系统）
if (process.platform !== 'win32') {
  try {
    execSync(`tar -czf ${tarPath} -C dist .`, { stdio: 'pipe' });
    const stats = fs.statSync(tarPath);
    const size = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`  ${colors.green}✅${colors.reset} TAR包创建完成: ${tarName} (${size} MB)`);
  } catch (error) {
    console.log(`  ${colors.yellow}⚠️${colors.reset} 创建TAR包失败: ${error.message}`);
  }
}

// 创建安装脚本
console.log(`${colors.blue}📜 创建安装脚本...${colors.reset}`);
const installScript = `#!/bin/bash

# AI周报生成器安装脚本
# 版本: ${version}

echo "🔧 安装AI周报生成器 v${version}"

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

# 解压文件
echo "📦 解压文件..."
tar -xzf ai-weekly-report-v${version}.tar.gz

# 进入目录
cd ai-weekly-report

# 安装依赖
echo "📥 安装依赖..."
npm install --production

# 运行后安装脚本
echo "🚀 初始化..."
node scripts/postinstall.js

echo ""
echo "🎉 安装完成！"
echo ""
echo "使用方式:"
echo "  weekly-report generate --name \"你的名字\" --template internet"
echo "  weekly-report help 查看帮助"
echo ""
`;

const installScriptPath = path.resolve(releaseDir, 'install.sh');
fs.writeFileSync(installScriptPath, installScript, 'utf8');
fs.chmodSync(installScriptPath, '755');
console.log(`  ${colors.green}✅${colors.reset} 创建安装脚本: install.sh`);

// 创建Windows安装脚本
const installScriptWin = `@echo off
REM AI周报生成器安装脚本 (Windows)
REM 版本: ${version}

echo 🔧 安装AI周报生成器 v${version}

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

echo 📦 解压文件...
powershell -Command "Expand-Archive -Path 'ai-weekly-report-v${version}.zip' -DestinationPath '.'"

echo 📥 安装依赖...
cd ai-weekly-report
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
`;

const installScriptWinPath = path.resolve(releaseDir, 'install.bat');
fs.writeFileSync(installScriptWinPath, installScriptWin, 'utf8');
console.log(`  ${colors.green}✅${colors.reset} 创建Windows安装脚本: install.bat`);

// 创建发布说明
console.log(`${colors.blue}📋 创建发布说明...${colors.reset}`);
const releaseNotes = `# AI周报生成器 v${version}

## 🎉 新版本发布

### 版本信息
- **版本号**: ${version}
- **发布日期**: ${new Date().toISOString().split('T')[0]}
- **Node.js要求**: >=16.0.0

### 功能特性
✅ 支持5个行业模板（互联网、销售、教育、行政、技术）
✅ 交互式命令行界面
✅ 批量生成支持
✅ 模板管理系统
✅ 配置管理
✅ 完整的帮助文档

### 安装方式

#### 1. 使用安装脚本（推荐）
\`\`\`bash
# Linux/macOS
chmod +x install.sh
./install.sh

# Windows
install.bat
\`\`\`

#### 2. 手动安装
\`\`\`bash
# 解压
tar -xzf ai-weekly-report-v${version}.tar.gz
# 或
unzip ai-weekly-report-v${version}.zip

# 进入目录
cd ai-weekly-report

# 安装依赖
npm install --production

# 初始化
node scripts/postinstall.js
\`\`\`

#### 3. 从源码安装
\`\`\`bash
git clone <repository-url>
cd ai-weekly-report
npm install
npm run postinstall
\`\`\`

### 快速开始
\`\`\`bash
# 生成周报
weekly-report generate --name "你的名字" --template internet

# 查看模板
weekly-report template --list

# 获取帮助
weekly-report help
\`\`\`

### 文件清单
- \`ai-weekly-report-v${version}.zip\` - Windows压缩包
- \`ai-weekly-report-v${version}.tar.gz\` - Linux/macOS压缩包
- \`install.sh\` - Linux/macOS安装脚本
- \`install.bat\` - Windows安装脚本
- \`RELEASE_NOTES.md\` - 发布说明

### 系统要求
- **操作系统**: Windows 10+, macOS 10.15+, Linux
- **Node.js**: >=16.0.0
- **内存**: 至少512MB
- **磁盘空间**: 至少100MB

### 已知问题
- 暂无已知问题

### 更新日志
#### v${version} (${new Date().toISOString().split('T')[0]})
- 初始版本发布
- 包含所有核心功能
- 完整的安装和部署支持

### 技术支持
- 查看文档: docs/QUICK_START.md
- 报告问题: <issues-url>
- 获取帮助: <support-url>

---

**🎯 开始使用AI周报生成器，提升你的工作效率！**
`;

const releaseNotesPath = path.resolve(releaseDir, 'RELEASE_NOTES.md');
fs.writeFileSync(releaseNotesPath, releaseNotes, 'utf8');
console.log(`  ${colors.green}✅${colors.reset} 创建发布说明: RELEASE_NOTES.md`);

// 构建完成
console.log();
console.log(`${colors.cyan}========================================${colors.reset}`);
console.log(`${colors.green}🎉 构建完成！${colors.reset}`);
console.log(`${colors.cyan}========================================${colors.reset}`);
console.log();
console.log(`${colors.blue}📦 发布包位置:${colors.reset}`);
console.log(`  ${releaseDir}/`);
console.log();
console.log(`${colors.blue}📁 包含文件:${colors.reset}`);
fs.readdirSync(releaseDir).forEach(file => {
  const filePath = path.join(releaseDir, file);
  const stats = fs.statSync(filePath);
  const size = (stats.size / 1024 / 1024).toFixed(2);
  console.log(`  • ${file} (${size} MB)`);
});
console.log();
console.log(`${colors.blue}🚀 下一步:${colors.reset}`);
console.log(`  1. 测试发布包: 解压并运行安装脚本`);
console.log(`  2. 发布到npm: npm publish`);
console.log(`  3. 创建GitHub Release`);
console.log(`  4. 更新文档和网站`);
console.log();
console.log(`${colors.green}✅ 所有构建任务完成！${colors.reset}`);