#!/usr/bin/env node

/**
 * 测试用户界面功能
 * 验证交互式界面和命令行功能
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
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

async function testUIFunctionality() {
  log.section('测试用户界面功能');
  
  try {
    // 测试1: 命令行帮助
    log.info('测试1: 命令行帮助系统');
    await testCommandHelp();
    
    // 测试2: 快速生成功能
    log.info('测试2: 快速生成功能');
    await testQuickGenerate();
    
    // 测试3: 模板管理
    log.info('测试3: 模板管理功能');
    await testTemplateManagement();
    
    // 测试4: 配置管理
    log.info('测试4: 配置管理功能');
    await testConfigManagement();
    
    // 测试5: 批量生成
    log.info('测试5: 批量生成功能');
    await testBatchGenerate();
    
    log.success('所有用户界面功能测试完成！');
    
  } catch (error) {
    log.error(`测试失败: ${error.message}`);
    console.error(error.stack);
  }
}

function testCommandHelp() {
  try {
    log.info('测试帮助命令...');
    
    // 测试主帮助
    const helpOutput = execSync('node src/cli/index.js --help', { encoding: 'utf8' });
    if (helpOutput.includes('Usage:') && helpOutput.includes('Commands:')) {
      log.success('主帮助命令正常');
    } else {
      throw new Error('帮助命令输出异常');
    }
    
    // 测试帮助子命令
    const helpCommandOutput = execSync('node src/cli/index.js help', { encoding: 'utf8' });
    if (helpCommandOutput.includes('使用方式：')) {
      log.success('帮助子命令正常');
    } else {
      throw new Error('帮助子命令输出异常');
    }
    
    // 测试版本
    const versionOutput = execSync('node src/cli/index.js --version', { encoding: 'utf8' });
    if (versionOutput.includes('1.0.0')) {
      log.success('版本命令正常');
    } else {
      throw new Error('版本命令输出异常');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`命令行帮助测试失败: ${error.message}`);
  }
}

function testQuickGenerate() {
  try {
    log.info('测试快速生成命令...');
    
    // 创建测试输出目录
    const testDir = './test_output';
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }
    
    // 测试基本生成
    const outputFile = path.join(testDir, 'test_report.md');
    const command = `node src/cli/index.js generate --name "测试用户" --template internet --output "${outputFile}"`;
    
    log.info(`执行命令: ${command}`);
    const output = execSync(command, { encoding: 'utf8' });
    
    if (output.includes('✅ 周报生成成功！') && fs.existsSync(outputFile)) {
      log.success('快速生成命令正常');
      
      // 检查生成的文件
      const reportContent = fs.readFileSync(outputFile, 'utf8');
      if (reportContent.includes('测试用户') && reportContent.includes('周报')) {
        log.success('生成的周报内容正确');
      } else {
        log.warn('生成的周报内容可能有问题');
      }
    } else {
      throw new Error('快速生成命令输出异常或文件未生成');
    }
    
    // 测试JSON数据生成
    const jsonData = JSON.stringify({
      completedWorks: [
        {
          title: 'JSON测试工作',
          completion: '测试完成',
          results: '测试通过',
          value: '验证JSON功能'
        }
      ]
    });
    
    const jsonOutputFile = path.join(testDir, 'test_json_report.md');
    const jsonCommand = `node src/cli/index.js generate --name "JSON用户" --template sales --data '${jsonData}' --output "${jsonOutputFile}"`;
    
    log.info(`执行JSON命令: ${jsonCommand}`);
    const jsonOutput = execSync(jsonCommand, { encoding: 'utf8' });
    
    if (jsonOutput.includes('✅ 周报生成成功！') && fs.existsSync(jsonOutputFile)) {
      log.success('JSON数据生成正常');
    }
    
    // 清理测试文件
    fs.readdirSync(testDir).forEach(file => {
      fs.unlinkSync(path.join(testDir, file));
    });
    fs.rmdirSync(testDir);
    
    return true;
    
  } catch (error) {
    throw new Error(`快速生成测试失败: ${error.message}`);
  }
}

function testTemplateManagement() {
  try {
    log.info('测试模板管理命令...');
    
    // 测试列出模板
    const listOutput = execSync('node src/cli/index.js template --list', { encoding: 'utf8' });
    
    if (listOutput.includes('可用模板：') && 
        listOutput.includes('互联网行业模板') &&
        listOutput.includes('销售行业模板')) {
      log.success('模板列表命令正常');
    } else {
      throw new Error('模板列表命令输出异常');
    }
    
    // 测试查看模板详情
    const viewOutput = execSync('node src/cli/index.js template --view internet', { encoding: 'utf8' });
    
    if (viewOutput.includes('模板详情:') && 
        viewOutput.includes('章节结构：') &&
        viewOutput.includes('互联网行业模板')) {
      log.success('模板详情命令正常');
    } else {
      throw new Error('模板详情命令输出异常');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`模板管理测试失败: ${error.message}`);
  }
}

function testConfigManagement() {
  try {
    log.info('测试配置管理命令...');
    
    // 测试显示配置
    const configOutput = execSync('node src/cli/index.js config --show', { encoding: 'utf8' });
    
    if (configOutput.includes('当前系统配置：') && 
        configOutput.includes('AI周报助手')) {
      log.success('配置显示命令正常');
    } else {
      throw new Error('配置显示命令输出异常');
    }
    
    return true;
    
  } catch (error) {
    throw new Error(`配置管理测试失败: ${error.message}`);
  }
}

function testBatchGenerate() {
  try {
    log.info('测试批量生成命令...');
    
    // 创建测试数据
    const testDataDir = './test_batch_data';
    if (!fs.existsSync(testDataDir)) {
      fs.mkdirSync(testDataDir, { recursive: true });
    }
    
    // 创建测试JSON数据
    const testData = [
      {
        userName: '批量用户1',
        template: 'internet',
        completedWorks: [
          {
            title: '批量测试工作1',
            completion: '已完成',
            results: '测试通过',
            value: '验证批量功能'
          }
        ]
      },
      {
        userName: '批量用户2',
        template: 'sales',
        completedWorks: [
          {
            title: '批量测试工作2',
            completion: '已完成',
            results: '测试通过',
            value: '验证批量功能'
          }
        ]
      }
    ];
    
    const dataFile = path.join(testDataDir, 'batch_test.json');
    fs.writeFileSync(dataFile, JSON.stringify(testData, null, 2), 'utf8');
    
    // 测试批量生成
    const outputDir = './test_batch_output';
    const command = `node src/cli/index.js batch --file "${dataFile}" --output-dir "${outputDir}"`;
    
    log.info(`执行批量命令: ${command}`);
    const output = execSync(command, { encoding: 'utf8' });
    
    if (output.includes('批量生成完成！') && 
        output.includes('成功: 2 份') &&
        fs.existsSync(outputDir)) {
      log.success('批量生成命令正常');
      
      // 检查生成的文件
      const files = fs.readdirSync(outputDir);
      if (files.length >= 2) {
        log.success(`生成了 ${files.length} 个文件`);
      }
    } else {
      throw new Error('批量生成命令输出异常');
    }
    
    // 清理测试文件
    [testDataDir, outputDir].forEach(dir => {
      if (fs.existsSync(dir)) {
        fs.readdirSync(dir).forEach(file => {
          fs.unlinkSync(path.join(dir, file));
        });
        fs.rmdirSync(dir);
      }
    });
    
    return true;
    
  } catch (error) {
    throw new Error(`批量生成测试失败: ${error.message}`);
  }
}

// 运行测试
if (require.main === module) {
  testUIFunctionality()
    .then(() => {
      console.log();
      log.section('🎉 用户界面功能测试全部完成！');
      console.log();
      console.log('下一步:');
      console.log('  1. 运行交互式界面: node src/cli/index.js interactive');
      console.log('  2. 查看详细文档: cat docs/QUICK_START.md');
      console.log('  3. 开始实际使用！');
      console.log();
    })
    .catch(error => {
      console.error('\n❌ 测试失败:', error.message);
      process.exit(1);
    });
}

module.exports = {
  testUIFunctionality,
  testCommandHelp,
  testQuickGenerate,
  testTemplateManagement,
  testConfigManagement,
  testBatchGenerate
};