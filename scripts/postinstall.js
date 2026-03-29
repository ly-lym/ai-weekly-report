#!/usr/bin/env node

/**
 * 后安装脚本
 * 安装完成后执行初始化
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 安装后初始化...');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

// 创建必要的目录结构
const directories = [
  'templates',
  'reports',
  'data',
  'config',
  'logs'
];

console.log(`${colors.blue}📁 创建目录结构...${colors.reset}`);
directories.forEach(dir => {
  const dirPath = path.resolve(dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`  ${colors.green}✅${colors.reset} 创建: ${dir}`);
  } else {
    console.log(`  ${colors.blue}ℹ️${colors.reset} 已存在: ${dir}`);
  }
});

// 复制默认配置文件
console.log(`${colors.blue}⚙️ 设置配置文件...${colors.reset}`);
const configFiles = [
  { source: 'config/default.yaml', dest: 'config/user.yaml' },
  { source: '.env.example', dest: '.env' }
];

configFiles.forEach(({ source, dest }) => {
  const sourcePath = path.resolve(source);
  const destPath = path.resolve(dest);
  
  if (fs.existsSync(sourcePath) && !fs.existsSync(destPath)) {
    try {
      const content = fs.readFileSync(sourcePath, 'utf8');
      fs.writeFileSync(destPath, content, 'utf8');
      console.log(`  ${colors.green}✅${colors.reset} 创建: ${dest}`);
    } catch (error) {
      console.log(`  ${colors.yellow}⚠️${colors.reset} 无法创建: ${dest} - ${error.message}`);
    }
  } else if (fs.existsSync(destPath)) {
    console.log(`  ${colors.blue}ℹ️${colors.reset} 已存在: ${dest}`);
  }
});

// 设置文件权限（Unix-like系统）
if (process.platform !== 'win32') {
  console.log(`${colors.blue}🔒 设置文件权限...${colors.reset}`);
  try {
    // 设置可执行权限
    const executableFiles = [
      'src/cli/simple-index.js',
      'src/cli/index.js',
      'scripts/preinstall.js',
      'scripts/postinstall.js'
    ];
    
    executableFiles.forEach(file => {
      const filePath = path.resolve(file);
      if (fs.existsSync(filePath)) {
        fs.chmodSync(filePath, '755');
        console.log(`  ${colors.green}✅${colors.reset} 设置可执行: ${file}`);
      }
    });
  } catch (error) {
    console.log(`  ${colors.yellow}⚠️${colors.reset} 权限设置失败: ${error.message}`);
  }
}

// 运行初始测试
console.log(`${colors.blue}🧪 运行初始测试...${colors.reset}`);
try {
  // 检查核心模块是否能正常加载
  const testModules = [
    '../src/core/generator.js',
    '../src/templates/manager.js',
    '../src/cli/simple-index.js'
  ];
  
  testModules.forEach(modulePath => {
    try {
      require(modulePath);
      console.log(`  ${colors.green}✅${colors.reset} 模块加载: ${path.basename(modulePath)}`);
    } catch (error) {
      console.log(`  ${colors.yellow}⚠️${colors.reset} 模块加载失败: ${path.basename(modulePath)} - ${error.message}`);
    }
  });
  
  // 运行快速功能测试
  console.log(`${colors.blue}🔧 运行快速功能测试...${colors.reset}`);
  const testScript = path.resolve('test-core.js');
  if (fs.existsSync(testScript)) {
    try {
      const result = execSync(`node ${testScript}`, { encoding: 'utf8', stdio: 'pipe' });
      if (result.includes('🎉 核心功能测试全部完成！')) {
        console.log(`  ${colors.green}✅${colors.reset} 功能测试通过`);
      } else {
        console.log(`  ${colors.yellow}⚠️${colors.reset} 功能测试输出异常`);
      }
    } catch (error) {
      console.log(`  ${colors.yellow}⚠️${colors.reset} 功能测试失败: ${error.message}`);
    }
  }
} catch (error) {
  console.log(`  ${colors.yellow}⚠️${colors.reset} 测试过程中出错: ${error.message}`);
}

// 显示安装完成信息
console.log();
console.log(`${colors.cyan}🎉 AI周报生成器安装完成！${colors.reset}`);
console.log(`${colors.cyan}========================================${colors.reset}`);
console.log();
console.log(`${colors.blue}🚀 快速开始：${colors.reset}`);
console.log(`  1. 生成周报: ${colors.green}weekly-report generate --name "你的名字" --template internet${colors.reset}`);
console.log(`  2. 查看模板: ${colors.green}weekly-report template --list${colors.reset}`);
console.log(`  3. 获取帮助: ${colors.green}weekly-report help${colors.reset}`);
console.log();
console.log(`${colors.blue}📖 详细文档：${colors.reset}`);
console.log(`  查看 docs/QUICK_START.md 获取完整指南`);
console.log();
console.log(`${colors.blue}🔧 配置文件：${colors.reset}`);
console.log(`  编辑 config/user.yaml 自定义配置`);
console.log(`  编辑 .env 设置环境变量`);
console.log();
console.log(`${colors.blue}📊 目录结构：${colors.reset}`);
console.log(`  templates/ - 模板文件`);
console.log(`  reports/   - 生成的周报`);
console.log(`  data/      - 数据文件`);
console.log(`  config/    - 配置文件`);
console.log(`  logs/      - 日志文件`);
console.log();
console.log(`${colors.cyan}💡 提示：${colors.reset}`);
console.log(`  • 首次使用建议运行: ${colors.green}weekly-report help${colors.reset}`);
console.log(`  • 查看详细文档: ${colors.green}cat docs/QUICK_START.md${colors.reset}`);
console.log(`  • 报告问题请查看 logs/ 目录下的日志文件`);
console.log();
console.log(`${colors.green}✅ 安装和初始化完成！开始使用AI周报生成器吧！${colors.reset}`);

// 创建首次运行标记
const firstRunFile = path.resolve('.first-run');
if (!fs.existsSync(firstRunFile)) {
  fs.writeFileSync(firstRunFile, new Date().toISOString(), 'utf8');
}