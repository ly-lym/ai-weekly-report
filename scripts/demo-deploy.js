#!/usr/bin/env node

/**
 * 演示环境部署脚本
 * 快速部署演示环境
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');
const readline = require('readline');

console.log('🚀 AI周报生成器 - 演示环境部署');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

const log = {
  info: (msg) => console.log(`${colors.cyan}[INFO]${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}[ERROR]${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}[WARN]${colors.reset} ${msg}`),
  section: (msg) => {
    console.log();
    console.log(`${colors.magenta}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.magenta}${msg}${colors.reset}`);
    console.log(`${colors.magenta}${'='.repeat(60)}${colors.reset}`);
    console.log();
  }
};

// 创建命令行接口
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => {
    rl.question(query, resolve);
  });
}

async function runDemoDeployment() {
  try {
    log.section('AI周报生成器演示环境部署');
    
    // 显示部署选项
    log.info('选择部署方式:');
    console.log(`${colors.blue}1. 本地演示环境${colors.reset}`);
    console.log(`${colors.blue}2. Docker演示环境${colors.reset}`);
    console.log(`${colors.blue}3. 服务器演示环境${colors.reset}`);
    console.log(`${colors.blue}4. 云平台演示环境${colors.reset}`);
    
    const choice = await question(`${colors.yellow}请输入选择 (1-4): ${colors.reset}`);
    
    switch (choice) {
      case '1':
        await deployLocalDemo();
        break;
      case '2':
        await deployDockerDemo();
        break;
      case '3':
        await deployServerDemo();
        break;
      case '4':
        await deployCloudDemo();
        break;
      default:
        log.error('无效选择');
        rl.close();
        return;
    }
    
    rl.close();
    
  } catch (error) {
    log.error(`部署失败: ${error.message}`);
    console.error(error.stack);
    rl.close();
    process.exit(1);
  }
}

async function deployLocalDemo() {
  log.section('本地演示环境部署');
  
  try {
    // 检查系统要求
    log.info('检查系统要求...');
    
    // 检查Node.js
    try {
      const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
      log.success(`Node.js版本: ${nodeVersion}`);
      
      const versionNum = parseFloat(nodeVersion.slice(1));
      if (versionNum < 16) {
        throw new Error(`需要Node.js >= 16.0.0，当前: ${nodeVersion}`);
      }
    } catch (error) {
      throw new Error(`Node.js检查失败: ${error.message}`);
    }
    
    // 检查npm
    try {
      const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
      log.success(`npm版本: ${npmVersion}`);
    } catch (error) {
      log.warn(`npm检查失败: ${error.message}`);
    }
    
    // 创建演示目录
    const demoDir = 'demo-local';
    if (fs.existsSync(demoDir)) {
      const overwrite = await question(`${colors.yellow}演示目录已存在，是否覆盖？(y/N): ${colors.reset}`);
      if (overwrite.toLowerCase() !== 'y') {
        log.info('部署取消');
        return;
      }
      fs.rmSync(demoDir, { recursive: true, force: true });
    }
    
    fs.mkdirSync(demoDir, { recursive: true });
    log.success(`创建演示目录: ${demoDir}`);
    
    // 复制必要文件
    log.info('复制文件...');
    
    const filesToCopy = [
      { src: 'src/', dest: `${demoDir}/src/` },
      { src: 'templates/', dest: `${demoDir}/templates/` },
      { src: 'config/', dest: `${demoDir}/config/` },
      { src: 'scripts/', dest: `${demoDir}/scripts/` },
      { src: 'package.json', dest: `${demoDir}/package.json` },
      { src: 'README.md', dest: `${demoDir}/README.md` },
      { src: 'docs/QUICK_START.md', dest: `${demoDir}/QUICK_START.md` }
    ];
    
    filesToCopy.forEach(({ src, dest }) => {
      const srcPath = path.resolve(src);
      const destPath = path.resolve(dest);
      
      if (fs.existsSync(srcPath)) {
        if (fs.statSync(srcPath).isDirectory()) {
          copyDir(srcPath, destPath);
        } else {
          const destDir = path.dirname(destPath);
          if (!fs.existsSync(destDir)) {
            fs.mkdirSync(destDir, { recursive: true });
          }
          fs.copyFileSync(srcPath, destPath);
        }
        log.success(`复制: ${src} -> ${dest}`);
      }
    });
    
    // 安装依赖
    log.info('安装依赖...');
    process.chdir(demoDir);
    
    try {
      const installOutput = execSync('npm install --production', { encoding: 'utf8' });
      if (installOutput.includes('added') || installOutput.includes('up to date')) {
        log.success('依赖安装成功');
      }
    } catch (error) {
      throw new Error(`依赖安装失败: ${error.message}`);
    }
    
    // 运行后安装脚本
    log.info('初始化演示环境...');
    try {
      const postinstallOutput = execSync('node scripts/postinstall.js', { encoding: 'utf8' });
      if (postinstallOutput.includes('🎉 AI周报生成器安装完成！')) {
        log.success('初始化成功');
      }
    } catch (error) {
      log.warn(`初始化失败: ${error.message}`);
    }
    
    // 创建演示脚本
    log.info('创建演示脚本...');
    const demoScript = `#!/bin/bash

# AI周报生成器演示脚本
echo "🚀 启动AI周报生成器演示"

# 设置环境变量
export NODE_ENV=demo
export DEMO_MODE=true

echo ""
echo "📋 演示功能列表:"
echo "  1. 生成周报示例"
echo "  2. 查看模板列表"
echo "  3. 批量生成演示"
echo "  4. 交互式界面"
echo "  5. 退出演示"
echo ""

while true; do
  read -p "请选择功能 (1-5): " choice
  
  case \$choice in
    1)
      echo ""
      echo "📝 生成周报示例..."
      node src/cli/simple-index.js generate --name "演示用户" --template internet
      ;;
    2)
      echo ""
      echo "📂 查看模板列表..."
      node src/cli/simple-index.js template --list
      ;;
    3)
      echo ""
      echo "📊 批量生成演示..."
      # 创建演示数据
      cat > demo_data.json << EOF
[
  {
    "userName": "用户A",
    "template": "internet",
    "completedWorks": [
      {
        "title": "项目开发",
        "completion": "已完成",
        "results": "代码提交1000行",
        "value": "提升开发效率"
      }
    ]
  },
  {
    "userName": "用户B",
    "template": "sales",
    "completedWorks": [
      {
        "title": "客户拜访",
        "completion": "已完成",
        "results": "获得3个意向客户",
        "value": "拓展市场份额"
      }
    ]
  }
]
EOF
      node src/cli/simple-index.js batch --file demo_data.json --output-dir demo_reports
      ;;
    4)
      echo ""
      echo "🎨 启动交互式界面..."
      echo "注意: 交互式界面需要额外依赖"
      echo "请运行: npm install inquirer ora"
      echo "然后运行: node src/cli/interactive.js"
      ;;
    5)
      echo ""
      echo "👋 退出演示"
      exit 0
      ;;
    *)
      echo "无效选择"
      ;;
  esac
  
  echo ""
  echo "---"
  echo ""
done
`;
    
    const demoScriptPath = path.resolve('demo.sh');
    fs.writeFileSync(demoScriptPath, demoScript, 'utf8');
    if (process.platform !== 'win32') {
      fs.chmodSync(demoScriptPath, '755');
    }
    log.success(`创建演示脚本: ${demoScriptPath}`);
    
    // 创建Windows演示脚本
    const demoScriptWin = `@echo off
REM AI周报生成器演示脚本 (Windows)
echo 🚀 启动AI周报生成器演示

REM 设置环境变量
set NODE_ENV=demo
set DEMO_MODE=true

echo.
echo 📋 演示功能列表:
echo   1. 生成周报示例
echo   2. 查看模板列表
echo   3. 批量生成演示
echo   4. 交互式界面
echo   5. 退出演示
echo.

:menu
set /p choice=请选择功能 (1-5): 

if "%choice%"=="1" (
  echo.
  echo 📝 生成周报示例...
  node src/cli/simple-index.js generate --name "演示用户" --template internet
  goto continue
)

if "%choice%"=="2" (
  echo.
  echo 📂 查看模板列表...
  node src/cli/simple-index.js template --list
  goto continue
)

if "%choice%"=="3" (
  echo.
  echo 📊 批量生成演示...
  REM 创建演示数据
  echo [
  echo   {
  echo     "userName": "用户A",
  echo     "template": "internet",
  echo     "completedWorks": [
  echo       {
  echo         "title": "项目开发",
  echo         "completion": "已完成",
  echo         "results": "代码提交1000行",
  echo         "value": "提升开发效率"
  echo       }
  echo     ]
  echo   },
  echo   {
  echo     "userName": "用户B",
  echo     "template": "sales",
  echo     "completedWorks": [
  echo       {
  echo         "title": "客户拜访",
  echo         "completion": "已完成",
  echo         "results": "获得3个意向客户",
  echo         "value": "拓展市场份额"
  echo       }
  echo     ]
  echo   }
  echo ] > demo_data.json
  
  node src/cli/simple-index.js batch --file demo_data.json --output-dir demo_reports
  goto continue
)

if "%choice%"=="4" (
  echo.
  echo 🎨 启动交互式界面...
  echo 注意: 交互式界面需要额外依赖
  echo 请运行: npm install inquirer ora
  echo 然后运行: node src/cli/interactive.js
  goto continue
)

if "%choice%"=="5" (
  echo.
  echo 👋 退出演示
  exit /b 0
)

echo 无效选择
goto continue

:continue
echo.
echo ---
echo.
goto menu
`;
    
    const demoScriptWinPath = path.resolve('demo.bat');
    fs.writeFileSync(demoScriptWinPath, demoScriptWin, 'utf8');
    log.success(`创建Windows演示脚本: ${demoScriptWinPath}`);
    
    // 返回原目录
    process.chdir('..');
    
    // 部署完成
    log.section('🎉 本地演示环境部署完成！');
    console.log(`${colors.green}演示环境位置: ${demoDir}/${colors.reset}`);
    console.log();
    console.log(`${colors.blue}启动演示:${colors.reset}`);
    console.log(`  cd ${demoDir}`);
    if (process.platform !== 'win32') {
      console.log(`  ./demo.sh`);
    } else {
      console.log(`  demo.bat`);
    }
    console.log();
    console.log(`${colors.blue}演示功能:${colors.reset}`);
    console.log(`  1. 生成周报示例`);
    console.log(`  2. 查看模板列表`);
    console.log(`  3. 批量生成演示`);
    console.log(`  4. 交互式界面`);
    console.log();
    console.log(`${colors.green}✅ 演示环境准备就绪！${colors.reset}`);
    
    return true;
    
  } catch (error) {
    throw new Error(`本地演示环境部署失败: ${error.message}`);
  }
}

async function deployDockerDemo() {
  log.section('Docker演示环境部署');
  
  try {
    // 检查Docker
    log.info('检查Docker...');
    try {
      const dockerVersion = execSync('docker --version', { encoding: 'utf8' }).trim();
      log.success(`Docker版本: ${dockerVersion}`);
    } catch (error) {
      throw new Error(`Docker检查失败: ${error.message}`);
    }
    
    // 检查Docker Compose
    let hasDockerCompose = false;
    try {
      const composeVersion = execSync('docker-compose --version', { encoding: 'utf8' }).trim();
      log.success(`Docker Compose版本: ${composeVersion}`);
      hasDockerCompose = true;
    } catch (error) {
      log.warn('Docker Compose不可用，将使用Docker直接运行');
    }
    
    // 创建演示目录
    const demoDir = 'demo-docker';
    if (fs.existsSync(demoDir)) {
      const overwrite = await question(`${colors.yellow}演示目录已存在，是否覆盖？(y/N): ${colors.reset}`);
      if (overwrite.toLowerCase() !== 'y') {
        log.info('部署取消');
        return;
      }
      fs.rmSync(demoDir, { recursive: true, force: true });
    }
    
    fs.mkdirSync(demoDir, { recursive: true });
    log.success(`创建演示目录: ${demoDir}`);
    
    // 复制Docker配置文件
    log.info('复制Docker配置文件...');
    
    const dockerFiles = [
      'Dockerfile',
      'docker-compose.yml',
      '.dockerignore'
    ];
    
    dockerFiles.forEach(file => {
      if (fs.existsSync(file)) {
        const destPath = path.join(demoDir, file);
        fs.copyFileSync(file, destPath);
        log.success(`复制: ${file}`);
      }
    });
    
    // 创建Docker演示配置
    log.info('创建Docker演示配置...');
    
    // 创建简化的docker-compose.demo.yml
    const demoCompose = `version: '3.8'

services:
  weekly-report-demo:
    build: .
    container_name: ai-weekly-report-demo
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=demo
      - PORT=3000
      - HOST=0.0.0.0
      - DEMO_MODE=true
    volumes:
      - ./demo-reports:/app/reports
      - ./demo-data:/app/data
    command: >
      sh -c "echo '🚀 AI周报生成器演示环境已启动' &&
             echo '📝 使用方式:' &&
             echo '  1. 进入容器: docker exec -it ai-weekly-report-demo sh' &&
             echo '  2. 生成周报: weekly-report generate --name demo --template internet' &&
             echo '  3. 查看模板: weekly-report template --list' &&
             echo '📊 演示数据保存在 ./demo-reports/ 目录' &&
             tail -f /dev/null"
`;
    
    const demoComposePath = path.join(demoDir, 'docker-compose.demo.yml');
    fs.writeFileSync(demoComposePath, demoCompose, 'utf8');
    log.success(`创建演示配置: ${demoComposePath}`);
    
    // 创建启动脚本
    log.info('创建启动脚本...');
    
    const startScript = `#!/bin/bash

# Docker演示环境启动脚本
echo "🚀 启动AI周报生成器Docker演示环境"

# 检查Docker
if ! command -v docker &> /dev/null; then
    echo "❌ 需要安装Docker"
    exit 1
fi

# 构建镜像
echo "🔨 构建Docker镜像..."
docker build -t ai-weekly-report-demo .

# 启动容器
echo "🐳 启动容器..."
docker-compose -f docker-compose.demo.yml up -d

echo ""
echo "🎉 Docker演示环境已启动！"
echo ""
echo "📋 使用方式:"
echo "  1. 查看容器状态: docker ps"
echo "  2. 查看容器日志: docker logs ai-weekly-report-demo"
echo "  3. 进入容器: docker exec -it ai-weekly-report-demo sh"
echo "  4. 在容器中运行命令:"
echo "     • 生成周报: weekly-report generate --name demo --template internet"
echo "     • 查看模板: weekly-report template --list"
echo "     • 获取帮助: weekly-report help"
echo "  5.