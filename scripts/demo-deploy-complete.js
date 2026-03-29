#!/usr/bin/env node

/**
 * 演示环境部署脚本 - 完整版
 * 快速部署演示环境
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 AI周报生成器 - 演示环境部署工具');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.cyan}[INFO]${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}[ERROR]${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}[WARN]${colors.reset} ${msg}`),
  section: (msg) => {
    console.log();
    console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.blue}${msg}${colors.reset}`);
    console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}`);
    console.log();
  }
};

// 主函数
async function main() {
  log.section('AI周报生成器演示环境部署');
  
  try {
    // 显示菜单
    console.log(`${colors.cyan}选择部署方式:${colors.reset}`);
    console.log('1. 🖥️  本地演示环境 (推荐测试)');
    console.log('2. 🐳 Docker演示环境 (容器化)');
    console.log('3. 📋 服务器部署指南');
    console.log('4. ☁️  云平台部署指南');
    console.log('5. 📊 所有部署方式指南');
    
    // 由于readline在Windows上可能有问题，我们直接显示所有指南
    log.info('显示所有部署指南...');
    
    // 显示本地部署指南
    showLocalDeployGuide();
    
    // 显示Docker部署指南
    showDockerDeployGuide();
    
    // 显示服务器部署指南
    showServerDeployGuide();
    
    // 显示云平台部署指南
    showCloudDeployGuide();
    
    log.section('🎉 演示环境部署指南完成！');
    console.log(`${colors.green}下一步:${colors.reset}`);
    console.log('  1. 选择适合的部署方式');
    console.log('  2. 按照指南部署演示环境');
    console.log('  3. 测试演示环境功能');
    console.log('  4. 收集反馈和问题');
    console.log();
    console.log(`${colors.yellow}💡 提示:${colors.reset}`);
    console.log('  • 本地演示适合快速测试');
    console.log('  • Docker演示适合容器化环境');
    console.log('  • 服务器演示适合生产环境测试');
    console.log('  • 云平台演示适合云原生部署');
    
  } catch (error) {
    log.error(`部署指南生成失败: ${error.message}`);
    console.error(error.stack);
  }
}

function showLocalDeployGuide() {
  log.section('🖥️ 本地演示环境部署指南');
  
  console.log(`${colors.blue}步骤1: 准备环境${colors.reset}`);
  console.log('```bash');
  console.log('# 检查Node.js版本 (需要 >= 16.0.0)');
  console.log('node --version');
  console.log('');
  console.log('# 检查npm版本');
  console.log('npm --version');
  console.log('```');
  
  console.log(`${colors.blue}步骤2: 下载代码${colors.reset}`);
  console.log('```bash');
  console.log('# 克隆代码库');
  console.log('git clone https://github.com/yourusername/ai-weekly-report.git');
  console.log('cd ai-weekly-report');
  console.log('');
  console.log('# 或下载发布包');
  console.log('wget https://github.com/yourusername/ai-weekly-report/releases/latest/download/ai-weekly-report.tar.gz');
  console.log('tar -xzf ai-weekly-report.tar.gz');
  console.log('cd ai-weekly-report');
  console.log('```');
  
  console.log(`${colors.blue}步骤3: 安装和配置${colors.reset}`);
  console.log('```bash');
  console.log('# 安装依赖');
  console.log('npm install');
  console.log('');
  console.log('# 初始化');
  console.log('npm run postinstall');
  console.log('```');
  
  console.log(`${colors.blue}步骤4: 启动演示${colors.reset}`);
  console.log('```bash');
  console.log('# 生成示例周报');
  console.log('node src/cli/simple-index.js generate --name "演示用户" --template internet');
  console.log('');
  console.log('# 查看模板');
  console.log('node src/cli/simple-index.js template --list');
  console.log('');
  console.log('# 获取帮助');
  console.log('node src/cli/simple-index.js help');
  console.log('```');
  
  console.log(`${colors.blue}步骤5: 创建演示脚本${colors.reset}`);
  console.log('创建 `demo-local.sh`:');
  console.log('```bash');
  console.log('#!/bin/bash');
  console.log('echo "🚀 AI周报生成器本地演示"');
  console.log('echo ""');
  console.log('echo "1. 生成互联网行业周报"');
  console.log('node src/cli/simple-index.js generate --name "测试用户" --template internet --output demo-report.md');
  console.log('echo ""');
  console.log('echo "2. 生成销售行业周报"');
  console.log('node src/cli/simple-index.js generate --name "销售代表" --template sales --output sales-report.md');
  console.log('echo ""');
  console.log('echo "3. 查看所有模板"');
  console.log('node src/cli/simple-index.js template --list');
  console.log('echo ""');
  console.log('echo "✅ 演示完成！生成的报告在 demo-report.md 和 sales-report.md"');
  console.log('```');
  
  console.log(`${colors.green}✅ 本地演示环境部署完成！${colors.reset}`);
}

function showDockerDeployGuide() {
  log.section('🐳 Docker演示环境部署指南');
  
  console.log(`${colors.blue}前提条件${colors.reset}`);
  console.log('• 已安装Docker和Docker Compose');
  console.log('• 至少2GB可用内存');
  console.log('');
  
  console.log(`${colors.blue}步骤1: 准备Docker环境${colors.reset}`);
  console.log('```bash');
  console.log('# 检查Docker版本');
  console.log('docker --version');
  console.log('docker-compose --version');
  console.log('```');
  
  console.log(`${colors.blue}步骤2: 创建演示目录${colors.reset}`);
  console.log('```bash');
  console.log('mkdir ai-weekly-report-demo');
  console.log('cd ai-weekly-report-demo');
  console.log('```');
  
  console.log(`${colors.blue}步骤3: 创建docker-compose.yml${colors.reset}`);
  console.log('创建 `docker-compose.yml`:');
  console.log('```yaml');
  console.log('version: "3.8"');
  console.log('');
  console.log('services:');
  console.log('  weekly-report:');
  console.log('    image: node:18-alpine');
  console.log('    container_name: ai-weekly-report-demo');
  console.log('    working_dir: /app');
  console.log('    volumes:');
  console.log('      - ./app:/app');
  console.log('      - ./reports:/app/reports');
  console.log('      - ./data:/app/data');
  console.log('    ports:');
  console.log('      - "3000:3000"');
  console.log('    environment:');
  console.log('      - NODE_ENV=demo');
  console.log('    command: >');
  console.log('      sh -c "npm install &&');
  console.log('             npm run postinstall &&');
  console.log('             echo \"🚀 演示环境已启动\" &&');
  console.log('             echo \"使用方式: docker exec -it ai-weekly-report-demo sh\" &&');
  console.log('             tail -f /dev/null"');
  console.log('```');
  
  console.log(`${colors.blue}步骤4: 准备应用代码${colors.reset}`);
  console.log('```bash');
  console.log('# 创建应用目录');
  console.log('mkdir app');
  console.log('');
  console.log('# 复制必要文件（从项目根目录）');
  console.log('cp -r ../src app/');
  console.log('cp -r ../templates app/');
  console.log('cp -r ../config app/');
  console.log('cp -r ../scripts app/');
  console.log('cp ../package.json app/');
  console.log('cp ../README.md app/');
  console.log('```');
  
  console.log(`${colors.blue}步骤5: 启动演示环境${colors.reset}`);
  console.log('```bash');
  console.log('# 启动容器');
  console.log('docker-compose up -d');
  console.log('');
  console.log('# 查看状态');
  console.log('docker-compose ps');
  console.log('');
  console.log('# 查看日志');
  console.log('docker-compose logs -f');
  console.log('```');
  
  console.log(`${colors.blue}步骤6: 使用演示环境${colors.reset}`);
  console.log('```bash');
  console.log('# 进入容器');
  console.log('docker exec -it ai-weekly-report-demo sh');
  console.log('');
  console.log('# 在容器中运行命令');
  console.log('node src/cli/simple-index.js generate --name "Docker用户" --template internet');
  console.log('node src/cli/simple-index.js template --list');
  console.log('exit');
  console.log('```');
  
  console.log(`${colors.blue}步骤7: 查看生成的文件${colors.reset}`);
  console.log('```bash');
  console.log('# 查看生成的报告');
  console.log('ls reports/');
  console.log('cat reports/*.md');
  console.log('```');
  
  console.log(`${colors.blue}步骤8: 停止演示环境${colors.reset}`);
  console.log('```bash');
  console.log('docker-compose down');
  console.log('```');
  
  console.log(`${colors.green}✅ Docker演示环境部署完成！${colors.reset}`);
}

function showServerDeployGuide() {
  log.section('📋 服务器演示环境部署指南');
  
  console.log(`${colors.blue}服务器要求${colors.reset}`);
  console.log('• 操作系统: Ubuntu 22.04 LTS / CentOS 8 / Debian 11');
  console.log('• 配置: 1vCPU, 2GB内存, 20GB磁盘');
  console.log('• 网络: 公网IP，开放80/443端口');
  console.log('');
  
  console.log(`${colors.blue}部署脚本${colors.reset}`);
  console.log('创建 `deploy-server.sh`:');
  console.log('```bash');
  console.log('#!/bin/bash');
  console.log('');
  console.log('echo "🚀 AI周报生成器服务器部署脚本"');
  console.log('echo ""');
  console.log('');
  console.log('# 1. 系统更新');
  console.log('echo "1. 更新系统..."');
  console.log('sudo apt update && sudo apt upgrade -y');
  console.log('');
  console.log('# 2. 安装Node.js');
  console.log('echo "2. 安装Node.js..."');
  console.log('curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -');
  console.log('sudo apt install -y nodejs');
  console.log('');
  console.log('# 3. 安装PM2');
  console.log('echo "3. 安装PM2..."');
  console.log('sudo npm install -g pm2');
  console.log('');
  console.log('# 4. 创建应用目录');
  console.log('echo "4. 创建应用目录..."');
  console.log('sudo mkdir -p /opt/ai-weekly-report');
  console.log('sudo chown $USER:$USER /opt/ai-weekly-report');
  console.log('cd /opt/ai-weekly-report');
  console.log('');
  console.log('# 5. 下载代码');
  console.log('echo "5. 下载代码..."');
  console.log('git clone https://github.com/yourusername/ai-weekly-report.git .');
  console.log('');
  console.log('# 6. 安装依赖');
  console.log('echo "6. 安装依赖..."');
  console.log('npm install --production');
  console.log('');
  console.log('# 7. 初始化');
  console.log('echo "7. 初始化..."');
  console.log('npm run postinstall');
  console.log('');
  console.log('# 8. 启动服务');
  console.log('echo "8. 启动服务..."');
  console.log('pm2 start src/cli/simple-index.js --name "ai-weekly-report"');
  console.log('pm2 startup');
  console.log('pm2 save');
  console.log('');
  console.log('# 9. 安装Nginx（可选）');
  console.log('echo "9. 安装Nginx..."');
  console.log('sudo apt install -y nginx');
  console.log('');
  console.log('# 10. 配置Nginx');
  console.log('echo "10. 配置Nginx..."');
  console.log('sudo cat > /etc/nginx/sites-available/ai-weekly-report << EOF');
  console.log('server {');
  console.log('    listen 80;');
  console.log('    server_name _;');
  console.log('    ');
  console.log('    location / {');
  console.log('        proxy_pass http://localhost:3000;');
  console.log('        proxy_http_version 1.1;');
  console.log('        proxy_set_header Upgrade \$http_upgrade;');
  console.log('        proxy_set_header Connection "upgrade";');
  console.log('        proxy_set_header Host \$host;');
  console.log('        proxy_set_header X-Real-IP \$remote_addr;');
  console.log('        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;');
  console.log('    }');
  console.log('}');
  console.log('EOF');
  console.log('');
  console.log('sudo ln -s /etc/nginx/sites-available/ai-weekly-report /etc/nginx/sites-enabled/');
  console.log('sudo nginx -t');
  console.log('sudo systemctl reload nginx');
  console.log('');
  console.log('echo ""');
  console.log('echo "🎉 服务器部署完成！"');
  console.log('echo "访问: http://服务器IP"');
  console.log('echo "PM2状态: pm2 status"');
  console.log('echo "应用日志: pm2 logs ai-weekly-report"');
  console.log('```');
  
  console.log(`${colors.blue}使用说明${colors.reset}`);
  console.log('```bash');
  console.log('# 给脚本执行权限');
  console.log('chmod +x deploy-server.sh');
  console.log('');
  console.log('# 运行部署脚本');
  console.log('./deploy-server.sh');
  console.log('');
  console.log('# 测试部署');
  console.log('curl http://localhost:3000');
  console.log('pm2 status');
  console.log('```');
  
  console.log(`${colors.green}✅ 服务器演示环境部署指南完成！${colors.reset}`);
}

function showCloudDeployGuide() {
  log.section('☁️ 云平台演示环境部署指南');
  
  console.log(`${colors.blue}支持的云平台${colors.reset}`);
  console.log('• AWS (EC2, Elastic Beanstalk, ECS)');
  console.log('• Azure (VM, App Service, Container Instances)');
  console.log('• Google Cloud (Compute Engine, App Engine, Cloud Run)');
  console.log('• 阿里云 (ECS, 容器服务)');
  console.log('• 腾讯云 (CVM, 容器服务)');
  console.log('');
  
  console.log(`${colors.blue}AWS Elastic Beanstalk 部署${colors.reset}`);
  console.log('```bash');
  console.log('# 1. 安装EB CLI');
  console.log('pip install awsebcli --upgrade --user');
  console.log('');
  console.log('# 2. 初始化应用');
  console.log('eb init -p node.js ai-weekly-report-demo');
  console.log('');
  console.log('# 3. 创建环境');
  console.log('eb create ai-weekly-report-demo-env');
  console.log('');
  console.log('# 4. 部署');
  console.log('eb deploy');
  console.log('');
  console.log('# 5. 查看状态');
  console.log('eb status');
  console.log('eb open');
  console.log('```');
  
  console.log(`${colors.blue}Docker部署到云平台${colors.reset}`);
  console.log('```bash');
  console.log('# 1. 构建Docker镜像');
  console.log('docker build -t ai-weekly-report-demo .');
  console.log('');
  console.log('# 2. 推送到容器仓库');
  console.log('# AWS ECR');
  console.log('aws ecr create-repository --repository-name ai-weekly-report-demo');
  console.log('docker tag ai-weekly-report-demo:latest <account-id>.dkr.ecr.<region>.amazonaws.com/ai-weekly-report-demo:latest');
  console.log('aws ecr get-login-password | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com');
  console.log('docker push <account-id>.dkr.ecr.<region