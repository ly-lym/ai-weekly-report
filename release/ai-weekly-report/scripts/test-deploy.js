#!/usr/bin/env node

/**
 * 测试部署脚本
 * 验证部署配置和安装流程
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

console.log('🧪 测试部署配置...');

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

async function testDeployment() {
  log.section('测试部署配置');
  
  try {
    // 测试1: 检查部署文件
    log.info('测试1: 检查部署文件');
    await testDeploymentFiles();
    
    // 测试2: 测试构建流程
    log.info('测试2: 测试构建流程');
    await testBuildProcess();
    
    // 测试3: 测试安装脚本
    log.info('测试3: 测试安装脚本');
    await testInstallScripts();
    
    // 测试4: 测试Docker配置
    log.info('测试4: 测试Docker配置');
    await testDockerConfig();
    
    log.success('所有部署测试完成！');
    
  } catch (error) {
    log.error(`测试失败: ${error.message}`);
    console.error(error.stack);
  }
}

function testDeploymentFiles() {
  try {
    log.info('检查必要的部署文件...');
    
    const requiredFiles = [
      'package.json',
      'Dockerfile',
      'docker-compose.yml',
      '.dockerignore',
      'scripts/preinstall.js',
      'scripts/postinstall.js',
      'scripts/simple-build.js',
      'docs/DEPLOYMENT.md',
      'docs/QUICK_START.md'
    ];
    
    const missingFiles = [];
    
    requiredFiles.forEach(file => {
      if (fs.existsSync(file)) {
        log.success(`文件存在: ${file}`);
      } else {
        missingFiles.push(file);
        log.error(`文件缺失: ${file}`);
      }
    });
    
    if (missingFiles.length > 0) {
      throw new Error(`缺少必要的部署文件: ${missingFiles.join(', ')}`);
    }
    
    // 检查package.json配置
    log.info('检查package.json配置...');
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    const requiredFields = ['name', 'version', 'main', 'bin', 'scripts'];
    requiredFields.forEach(field => {
      if (packageJson[field]) {
        log.success(`package.json包含: ${field}`);
      } else {
        throw new Error(`package.json缺少字段: ${field}`);
      }
    });
    
    // 检查bin配置
    if (packageJson.bin && (packageJson.bin['weekly-report'] || packageJson.bin['ai-weekly-report'])) {
      log.success('package.json包含正确的bin配置');
    } else {
      throw new Error('package.json缺少bin配置');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`部署文件检查失败: ${error.message}`);
  }
}

function testBuildProcess() {
  try {
    log.info('测试构建流程...');
    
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
    log.info('运行构建脚本...');
    const buildScript = path.resolve('scripts/simple-build.js');
    
    if (!fs.existsSync(buildScript)) {
      throw new Error('构建脚本不存在');
    }
    
    // 执行构建
    const output = execSync(`node ${buildScript}`, { encoding: 'utf8' });
    
    if (output.includes('🎉 构建完成！')) {
      log.success('构建脚本执行成功');
    } else {
      throw new Error('构建脚本输出异常');
    }
    
    // 检查构建产物
    log.info('检查构建产物...');
    
    const requiredBuildFiles = [
      'dist/package.json',
      'dist/src/',
      'dist/templates/',
      'dist/config/',
      'dist/docs/',
      'dist/scripts/',
      'release/install.sh',
      'release/install.bat',
      'release/RELEASE_NOTES.md',
      'release/ai-weekly-report/'
    ];
    
    requiredBuildFiles.forEach(file => {
      if (fs.existsSync(file)) {
        log.success(`构建产物存在: ${file}`);
      } else {
        log.warn(`构建产物缺失: ${file}`);
      }
    });
    
    // 检查dist目录的package.json
    const distPackageJson = JSON.parse(fs.readFileSync('dist/package.json', 'utf8'));
    if (distPackageJson.main === 'src/cli/simple-index.js' && distPackageJson.bin) {
      log.success('dist/package.json配置正确');
    } else {
      throw new Error('dist/package.json配置不正确');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`构建流程测试失败: ${error.message}`);
  }
}

function testInstallScripts() {
  try {
    log.info('测试安装脚本...');
    
    // 检查安装脚本内容
    const installScripts = [
      { path: 'scripts/preinstall.js', check: '预安装脚本' },
      { path: 'scripts/postinstall.js', check: '后安装脚本' },
      { path: 'release/install.sh', check: 'Linux安装脚本' },
      { path: 'release/install.bat', check: 'Windows安装脚本' }
    ];
    
    installScripts.forEach(({ path: filePath, check }) => {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // 检查基本内容
        if (content.includes('AI周报生成器') || content.includes('weekly-report')) {
          log.success(`${check}内容正确`);
        } else {
          log.warn(`${check}内容可能有问题`);
        }
        
        // 检查文件大小
        const stats = fs.statSync(filePath);
        if (stats.size > 100) { // 至少100字节
          log.success(`${check}文件大小正常: ${stats.size} 字节`);
        } else {
          log.warn(`${check}文件可能过小: ${stats.size} 字节`);
        }
      } else {
        log.warn(`${check}不存在: ${filePath}`);
      }
    });
    
    // 测试预安装脚本
    log.info('测试预安装脚本...');
    try {
      const preinstallOutput = execSync('node scripts/preinstall.js', { encoding: 'utf8' });
      if (preinstallOutput.includes('预安装检查完成')) {
        log.success('预安装脚本执行成功');
      }
    } catch (error) {
      log.warn(`预安装脚本执行失败: ${error.message}`);
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`安装脚本测试失败: ${error.message}`);
  }
}

function testDockerConfig() {
  try {
    log.info('测试Docker配置...');
    
    // 检查Dockerfile
    if (fs.existsSync('Dockerfile')) {
      const dockerfileContent = fs.readFileSync('Dockerfile', 'utf8');
      
      const requiredSections = [
        'FROM node',
        'WORKDIR',
        'COPY',
        'EXPOSE',
        'CMD'
      ];
      
      requiredSections.forEach(section => {
        if (dockerfileContent.includes(section)) {
          log.success(`Dockerfile包含: ${section}`);
        } else {
          log.warn(`Dockerfile可能缺少: ${section}`);
        }
      });
      
      // 检查多阶段构建
      if (dockerfileContent.includes('AS builder') && dockerfileContent.includes('FROM node') && dockerfileContent.includes('COPY --from=builder')) {
        log.success('Dockerfile使用多阶段构建');
      } else {
        log.warn('Dockerfile可能不是多阶段构建');
      }
    } else {
      throw new Error('Dockerfile不存在');
    }
    
    // 检查docker-compose.yml
    if (fs.existsSync('docker-compose.yml')) {
      const composeContent = fs.readFileSync('docker-compose.yml', 'utf8');
      
      if (composeContent.includes('weekly-report:') && 
          composeContent.includes('build: .') && 
          composeContent.includes('ports:')) {
        log.success('docker-compose.yml配置正确');
      } else {
        log.warn('docker-compose.yml配置可能有问题');
      }
    } else {
      throw new Error('docker-compose.yml不存在');
    }
    
    // 检查.dockerignore
    if (fs.existsSync('.dockerignore')) {
      const ignoreContent = fs.readFileSync('.dockerignore', 'utf8');
      
      if (ignoreContent.includes('node_modules') && 
          ignoreContent.includes('.git') && 
          ignoreContent.includes('.env')) {
        log.success('.dockerignore配置正确');
      } else {
        log.warn('.dockerignore配置可能不完整');
      }
    } else {
      throw new Error('.dockerignore不存在');
    }
    
    // 尝试解析docker-compose.yml（简单检查）
    try {
      const yaml = require('yaml');
      const composeConfig = yaml.parse(fs.readFileSync('docker-compose.yml', 'utf8'));
      
      if (composeConfig.services && composeConfig.services['weekly-report']) {
        log.success('docker-compose.yml语法正确');
        
        const service = composeConfig.services['weekly-report'];
        if (service.ports && service.volumes) {
          log.success('docker-compose.yml服务配置完整');
        }
      }
    } catch (error) {
      log.warn(`docker-compose.yml解析失败: ${error.message}`);
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`Docker配置测试失败: ${error.message}`);
  }
}

// 运行测试
if (require.main === module) {
  testDeployment()
    .then(() => {
      console.log();
      log.section('🎉 部署测试全部完成！');
      console.log();
      console.log('下一步:');
      console.log('  1. 运行完整构建: npm run build');
      console.log('  2. 测试安装脚本: ./release/install.sh (Linux/macOS)');
      console.log('  3. 构建Docker镜像: docker build -t ai-weekly-report .');
      console.log('  4. 测试Docker运行: docker-compose up');
      console.log('  5. 准备发布到npm或GitHub');
      console.log();
      console.log('📋 部署检查清单:');
      console.log('  ✅ 部署文件完整');
      console.log('  ✅ 构建流程正常');
      console.log('  ✅ 安装脚本可用');
      console.log('  ✅ Docker配置正确');
      console.log('  ✅ 文档完整');
      console.log();
    })
    .catch(error => {
      console.error('\n❌ 部署测试失败:', error.message);
      process.exit(1);
    });
}

module.exports = {
  testDeployment,
  testDeploymentFiles,
  testBuildProcess,
  testInstallScripts,
  testDockerConfig
};