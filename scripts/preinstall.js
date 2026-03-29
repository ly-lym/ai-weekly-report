#!/usr/bin/env node

/**
 * 预安装脚本
 * 检查系统环境和依赖
 */

const os = require('os');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 检查系统环境...');

// 检查Node.js版本
const nodeVersion = process.version;
const requiredVersion = '16.0.0';
console.log(`Node.js版本: ${nodeVersion}`);

if (parseFloat(nodeVersion.slice(1)) < parseFloat(requiredVersion)) {
  console.error(`❌ 需要Node.js ${requiredVersion} 或更高版本`);
  console.error(`当前版本: ${nodeVersion}`);
  process.exit(1);
}

// 检查npm版本
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
  console.log(`npm版本: ${npmVersion}`);
} catch (error) {
  console.warn('⚠️ 无法检查npm版本');
}

// 检查操作系统
const platform = os.platform();
const arch = os.arch();
console.log(`操作系统: ${platform} (${arch})`);

// 检查磁盘空间
try {
  const freeSpace = os.freemem() / 1024 / 1024 / 1024; // GB
  console.log(`可用内存: ${freeSpace.toFixed(2)} GB`);
  
  if (freeSpace < 0.5) {
    console.warn('⚠️ 可用内存较少，建议释放空间');
  }
} catch (error) {
  console.warn('⚠️ 无法检查磁盘空间');
}

// 检查必要的目录权限
const requiredDirs = [
  '.',
  'templates',
  'reports',
  'data'
];

console.log('🔍 检查目录权限...');
requiredDirs.forEach(dir => {
  try {
    const dirPath = path.resolve(dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`✅ 创建目录: ${dir}`);
    } else {
      // 尝试写入测试文件检查权限
      const testFile = path.join(dirPath, '.permission_test');
      fs.writeFileSync(testFile, 'test');
      fs.unlinkSync(testFile);
      console.log(`✅ 目录可写: ${dir}`);
    }
  } catch (error) {
    console.error(`❌ 目录权限错误: ${dir} - ${error.message}`);
    process.exit(1);
  }
});

// 检查必要的系统工具
const requiredTools = ['node', 'npm'];
console.log('🔍 检查系统工具...');
requiredTools.forEach(tool => {
  try {
    execSync(`${tool} --version`, { stdio: 'ignore' });
    console.log(`✅ 工具可用: ${tool}`);
  } catch (error) {
    console.warn(`⚠️ 工具可能不可用: ${tool}`);
  }
});

console.log('✅ 预安装检查完成');
console.log('📦 开始安装依赖...');