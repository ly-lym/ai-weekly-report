#!/usr/bin/env node

/**
 * 发布脚本
 * 自动化发布流程
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

console.log('🚀 AI周报生成器 - 发布流程');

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

async function runReleaseProcess() {
  try {
    log.section('AI周报生成器发布流程');
    
    // 显示当前版本信息
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    log.info(`当前版本: ${packageJson.version}`);
    log.info(`项目名称: ${packageJson.name}`);
    log.info(`描述: ${packageJson.description}`);
    
    // 确认发布
    const confirm = await question(`${colors.yellow}确认开始发布流程？(y/N): ${colors.reset}`);
    if (confirm.toLowerCase() !== 'y') {
      log.info('发布取消');
      rl.close();
      return;
    }
    
    // 步骤1: 运行测试
    log.section('步骤1: 运行测试');
    await runTests();
    
    // 步骤2: 构建项目
    log.section('步骤2: 构建项目');
    await buildProject();
    
    // 步骤3: 创建发布包
    log.section('步骤3: 创建发布包');
    await createReleasePackage();
    
    // 步骤4: 更新版本号（可选）
    log.section('步骤4: 更新版本号');
    const newVersion = await updateVersion();
    
    // 步骤5: 创建Git标签
    log.section('步骤5: 创建Git标签');
    await createGitTag(newVersion);
    
    // 步骤6: 生成发布说明
    log.section('步骤6: 生成发布说明');
    await generateReleaseNotes(newVersion);
    
    // 步骤7: 发布到npm（可选）
    log.section('步骤7: 发布到npm');
    await publishToNpm();
    
    // 步骤8: 创建GitHub Release（手动）
    log.section('步骤8: 创建GitHub Release');
    showGitHubReleaseInstructions(newVersion);
    
    // 完成
    log.section('🎉 发布流程完成！');
    console.log(`版本 ${newVersion} 已准备发布`);
    console.log();
    console.log('下一步:');
    console.log('  1. 上传发布包到GitHub Release');
    console.log('  2. 更新文档和网站');
    console.log('  3. 通知用户和社区');
    console.log('  4. 监控反馈和问题');
    console.log();
    
    rl.close();
    
  } catch (error) {
    log.error(`发布流程失败: ${error.message}`);
    console.error(error.stack);
    rl.close();
    process.exit(1);
  }
}

async function runTests() {
  try {
    log.info('运行功能测试...');
    
    // 运行核心测试
    const coreTestOutput = execSync('node test-core.js', { encoding: 'utf8' });
    if (coreTestOutput.includes('🎉 核心功能测试全部完成！')) {
      log.success('核心功能测试通过');
    } else {
      throw new Error('核心功能测试失败');
    }
    
    // 运行UI测试
    const uiTestOutput = execSync('node test-ui.js', { encoding: 'utf8' });
    if (uiTestOutput.includes('🎉 用户界面功能测试全部完成！')) {
      log.success('用户界面测试通过');
    } else {
      throw new Error('用户界面测试失败');
    }
    
    // 运行部署测试
    const deployTestOutput = execSync('node scripts/test-deploy.js', { encoding: 'utf8' });
    if (deployTestOutput.includes('🎉 部署测试全部完成！')) {
      log.success('部署测试通过');
    } else {
      throw new Error('部署测试失败');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`测试失败: ${error.message}`);
  }
}

async function buildProject() {
  try {
    log.info('构建项目...');
    
    // 清理之前的构建
    const buildDir = 'dist';
    const releaseDir = 'release';
    
    [buildDir, releaseDir].forEach(dir => {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
        log.info(`清理目录: ${dir}`);
      }
    });
    
    // 运行构建脚本
    const buildOutput = execSync('npm run build', { encoding: 'utf8' });
    if (buildOutput.includes('🎉 构建完成！')) {
      log.success('项目构建成功');
      
      // 检查构建产物
      const releaseFiles = fs.readdirSync('release');
      log.info(`生成发布文件: ${releaseFiles.length} 个`);
      releaseFiles.forEach(file => {
        const filePath = path.join('release', file);
        const stats = fs.statSync(filePath);
        const size = (stats.size / 1024).toFixed(2);
        log.info(`  • ${file} (${size} KB)`);
      });
      
    } else {
      throw new Error('构建失败');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`构建失败: ${error.message}`);
  }
}

async function createReleasePackage() {
  try {
    log.info('创建发布包...');
    
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const version = packageJson.version;
    
    // 创建发布包目录
    const releasePackageDir = `release-package-v${version}`;
    if (fs.existsSync(releasePackageDir)) {
      fs.rmSync(releasePackageDir, { recursive: true, force: true });
    }
    fs.mkdirSync(releasePackageDir, { recursive: true });
    
    // 复制文件到发布包
    const filesToCopy = [
      { src: 'release/install.sh', dest: 'install.sh' },
      { src: 'release/install.bat', dest: 'install.bat' },
      { src: 'release/RELEASE_NOTES.md', dest: 'RELEASE_NOTES.md' },
      { src: 'release/ai-weekly-report/', dest: 'ai-weekly-report/' },
      { src: 'docs/QUICK_START.md', dest: 'QUICK_START.md' },
      { src: 'docs/DEPLOYMENT.md', dest: 'DEPLOYMENT.md' },
      { src: 'LICENSE', dest: 'LICENSE' },
      { src: 'README.md', dest: 'README.md' }
    ];
    
    filesToCopy.forEach(({ src, dest }) => {
      const srcPath = path.resolve(src);
      const destPath = path.join(releasePackageDir, dest);
      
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
      } else {
        log.warn(`文件不存在: ${src}`);
      }
    });
    
    // 创建压缩包
    log.info('创建压缩包...');
    
    // 在Windows上使用PowerShell压缩
    if (process.platform === 'win32') {
      const zipPath = path.resolve(`${releasePackageDir}.zip`);
      const psCommand = `Compress-Archive -Path "${releasePackageDir}\\*" -DestinationPath "${zipPath}" -Force`;
      execSync(`powershell -Command "${psCommand}"`, { stdio: 'pipe' });
      log.success(`创建ZIP包: ${zipPath}`);
    } else {
      // 在Unix-like系统上使用tar
      const tarPath = path.resolve(`${releasePackageDir}.tar.gz`);
      execSync(`tar -czf "${tarPath}" -C "${releasePackageDir}" .`, { stdio: 'pipe' });
      log.success(`创建TAR包: ${tarPath}`);
    }
    
    // 清理临时目录
    fs.rmSync(releasePackageDir, { recursive: true, force: true });
    
    return true;
    
  } catch (error) {
    throw new Error(`创建发布包失败: ${error.message}`);
  }
}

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

async function updateVersion() {
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const currentVersion = packageJson.version;
    
    log.info(`当前版本: ${currentVersion}`);
    
    const versionOptions = [
      'patch (1.0.0 → 1.0.1) - bug修复',
      'minor (1.0.0 → 1.1.0) - 新功能，向后兼容',
      'major (1.0.0 → 2.0.0) - 重大变更，不兼容',
      '保持当前版本'
    ];
    
    console.log(`${colors.blue}选择版本更新类型:${colors.reset}`);
    versionOptions.forEach((option, index) => {
      console.log(`  ${index + 1}. ${option}`);
    });
    
    const choice = await question(`${colors.yellow}请输入选择 (1-4): ${colors.reset}`);
    
    let newVersion = currentVersion;
    const [major, minor, patch] = currentVersion.split('.').map(Number);
    
    switch (choice) {
      case '1': // patch
        newVersion = `${major}.${minor}.${patch + 1}`;
        break;
      case '2': // minor
        newVersion = `${major}.${minor + 1}.0`;
        break;
      case '3': // major
        newVersion = `${major + 1}.0.0`;
        break;
      case '4': // 保持当前
        newVersion = currentVersion;
        break;
      default:
        log.warn('无效选择，保持当前版本');
        newVersion = currentVersion;
    }
    
    if (newVersion !== currentVersion) {
      // 更新package.json
      packageJson.version = newVersion;
      fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2), 'utf8');
      log.success(`版本更新: ${currentVersion} → ${newVersion}`);
    } else {
      log.info('保持当前版本');
    }
    
    return newVersion;
    
  } catch (error) {
    throw new Error(`更新版本失败: ${error.message}`);
  }
}

async function createGitTag(version) {
  try {
    log.info('创建Git标签...');
    
    // 检查是否在Git仓库中
    try {
      execSync('git rev-parse --is-inside-work-tree', { stdio: 'pipe' });
    } catch (error) {
      log.warn('不在Git仓库中，跳过标签创建');
      return false;
    }
    
    const tagName = `v${version}`;
    const tagMessage = `Release ${version}`;
    
    // 检查标签是否已存在
    try {
      execSync(`git rev-parse refs/tags/${tagName}`, { stdio: 'pipe' });
      log.warn(`标签 ${tagName} 已存在`);
      
      const overwrite = await question(`${colors.yellow}是否覆盖现有标签？(y/N): ${colors.reset}`);
      if (overwrite.toLowerCase() !== 'y') {
        log.info('跳过标签创建');
        return false;
      }
      
      // 删除现有标签
      execSync(`git tag -d ${tagName}`, { stdio: 'pipe' });
      execSync(`git push origin :refs/tags/${tagName}`, { stdio: 'pipe' });
      log.info(`删除标签: ${tagName}`);
    } catch (error) {
      // 标签不存在，继续
    }
    
    // 创建新标签
    execSync(`git tag -a ${tagName} -m "${tagMessage}"`, { stdio: 'pipe' });
    log.success(`创建标签: ${tagName}`);
    
    // 推送标签
    const pushTag = await question(`${colors.yellow}是否推送标签到远程仓库？(y/N): ${colors.reset}`);
    if (pushTag.toLowerCase() === 'y') {
      execSync(`git push origin ${tagName}`, { stdio: 'pipe' });
      log.success(`推送标签: ${tagName}`);
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`创建Git标签失败: ${error.message}`);
  }
}

async function generateReleaseNotes(version) {
  try {
    log.info('生成发布说明...');
    
    const releaseNotes = `# AI周报生成器 v${version}

## 🎉 新版本发布

### 发布日期
${new Date().toISOString().split('T')[0]}

### 版本亮点
✅ 完整的AI周报生成功能
✅ 支持5个行业模板
✅ 交互式命令行界面
✅ 批量生成支持
✅ 完整的部署方案

### 功能特性

#### 核心功能
- **周报生成**: 快速生成专业周报
- **模板管理**: 5个行业模板，支持自定义
- **批量处理**: 支持JSON/CSV批量生成
- **配置管理**: 灵活的配置系统

#### 用户体验
- **交互式界面**: 友好的命令行向导
- **彩色输出**: 美观的终端界面
- **详细帮助**: 完整的文档和示例
- **错误处理**: 完善的错误恢复机制

#### 部署选项
- **本地安装**: 简单快速的安装
- **Docker部署**: 容器化部署
- **服务器部署**: 生产环境部署
- **云平台**: 支持主流云平台

### 安装方式

#### 快速安装
\`\`\`bash
# 使用安装脚本
curl -O https://github.com/yourusername/ai-weekly-report/releases/download/v${version}/install.sh
chmod +x install.sh
./install.sh
\`\`\`

#### 从源码安装
\`\`\`bash
git clone https://github.com/yourusername/ai-weekly-report.git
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

### 系统要求
- **Node.js**: >=16.0.0
- **操作系统**: Windows, macOS, Linux
- **内存**: 至少512MB
- **磁盘空间**: 至少100MB

### 更新日志

#### v${version}
- 初始版本发布
- 包含所有核心功能
- 完整的部署支持
- 详细的文档

### 获取帮助
- 查看文档: docs/ 目录
- 报告问题: GitHub Issues
- 获取支持: 社区论坛

### 贡献者
感谢所有贡献者的努力！

### 许可证
MIT License

---

**🎯 开始使用AI周报生成器，提升你的工作效率！**
`;
    
    const releaseNotesPath = path.resolve(`RELEASE_v${version}.md`);
    fs.writeFileSync(releaseNotesPath, releaseNotes, 'utf8');
    log.success(`生成发布说明: ${releaseNotesPath}`);
    
    // 复制到release目录
    const releaseNotesDest = path.resolve('release', `RELEASE_v${version}.md`);
    fs.copyFileSync(releaseNotesPath, releaseNotesDest);
    log.success(`复制到release目录`);
    
    return true;
    
  } catch (error) {
    throw new Error(`生成发布说明失败: ${error.message}`);
  }
}

async function publishToNpm() {
  try {
    log.info('发布到npm...');
    
    const confirm = await question(`${colors.yellow}是否发布到npm？(y/N): ${colors.reset}`);
    if (confirm.toLowerCase() !== 'y') {
      log.info('跳过npm发布');
      return false;
    }
    
    // 检查是否已登录npm
    try {
      execSync('npm whoami', { stdio: 'pipe' });
      log.success('npm已登录');
    } catch (error) {
      log.error('npm未登录，请先运行: npm login');
      return false;
    }
    
    // 运行npm publish
    log.info('运行npm publish...');
    const publishOutput = execSync('npm publish', { encoding: 'utf8' });
    
    if (publishOutput.includes('published') || publishOutput.includes('+ ai-weekly-report')) {
      log.success('npm发布成功');
      
      // 显示发布信息
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      console.log();
      console.log(`${colors.green}✅ 包已发布到npm${colors.reset}`);
      console.log(`  名称: ${packageJson.name}`);
      console.log(`  版本: ${packageJson.version}`);
      console.log(`  访问: https://www.npmjs.com/package/${packageJson.name}`);
      console.log();
      
      return true;
    } else {
      throw new Error('npm发布失败');
    }
    
  } catch (error) {
    throw new Error(`npm发布失败: ${error.message}`);
  }
}

function showGitHubReleaseInstructions(version) {
  log.info('GitHub Release创建指南:');
  console.log();
  console.log(`${colors.blue}手动创建GitHub Release:${colors.reset}`);
  console.log();
  console.log('1. 访问GitHub仓库页面');
  console.log('2. 点击 "Releases" 标签');
  console.log('3. 点击 "Draft a new release"');
  console.log('4. 填写以下信息:');
  console.log(`   • Tag: v${version}`);
  console.log(`   • Title: AI周报生成器 v${version}`);
  console.log('   • 描述: 复制 RELEASE_v${version}.md 内容');
  console.log('5. 上传发布文件:');
  console.log('   • install.sh');
  console.log('   • install.bat');
  console.log('   • RELEASE_NOTES.md');
  console.log('   • ai-weekly-report/ 目录内容');
  console.log('6. 点击 "Publish release"');
  console.log();
  console.log(`${colors.blue}或使用GitHub CLI:${colors.reset}`);
  console.log('```bash');
  console.log('# 创建Release');
  console.log(`gh release create v${version} \\`);
  console.log('  --title "AI周报生成器 v${version}" \\');
  console.log('  --notes-file RELEASE_v${version}.md \\');
  console.log('  release/install.sh \\');
  console.log('  release/install.bat \\');
  console.log('  release/RELEASE_NOTES.md \\');
  console.log('  release/ai-weekly-report/');
  console.log('```');
  console.log();
}

// 运行发布流程
if (require.main === module) {
  runReleaseProcess().catch(error => {
    console.error(`${colors.red}❌ 发布流程失败: ${error.message}${colors.reset}`);
    console.error(error.stack);
    process.exit(1);
  });
}

module.exports = {
  runReleaseProcess,
  runTests,
  buildProject,
  createReleasePackage,
  updateVersion,
  createGitTag,
  generateReleaseNotes,
  publishToNpm
};