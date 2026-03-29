#!/usr/bin/env node

/**
 * 测试核心功能
 * 验证周报生成器核心类和模板管理系统
 */

const WeeklyReportGenerator = require('./src/core/generator');
const TemplateManager = require('./src/templates/manager');
const path = require('path');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.cyan}[INFO]${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}[ERROR]${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}[WARN]${colors.reset} ${msg}`)
};

async function testCoreFunctionality() {
  log.info('开始测试核心功能...');
  console.log('='.repeat(60));
  
  try {
    // 测试1: 模板管理器
    log.info('测试1: 模板管理器');
    await testTemplateManager();
    
    // 测试2: 周报生成器
    log.info('测试2: 周报生成器');
    await testWeeklyReportGenerator();
    
    // 测试3: 集成测试
    log.info('测试3: 集成测试');
    await testIntegration();
    
    log.success('所有核心功能测试完成！');
    
  } catch (error) {
    log.error(`测试失败: ${error.message}`);
    console.error(error.stack);
  }
}

async function testTemplateManager() {
  try {
    log.info('初始化模板管理器...');
    const templateManager = new TemplateManager({
      templatesPath: './templates',
      debug: true
    });
    
    // 加载所有模板
    log.info('加载所有模板...');
    const templates = await templateManager.loadAllTemplates();
    log.success(`成功加载 ${Object.keys(templates).length} 个模板`);
    
    // 获取模板列表
    const templateList = templateManager.getTemplateList();
    console.log('\n可用模板:');
    templateList.forEach(template => {
      console.log(`  - ${template.id}: ${template.name} (${template.sections}个章节)`);
    });
    
    // 测试获取单个模板
    const internetTemplate = templateManager.getTemplate('internet');
    log.success(`获取模板: ${internetTemplate.name}`);
    console.log(`  章节: ${internetTemplate.sections.length}个`);
    console.log(`  关键词: ${internetTemplate.keywords.length}个`);
    
    // 测试搜索模板
    const searchResults = templateManager.searchTemplates('销售');
    log.success(`搜索"销售"找到 ${searchResults.length} 个模板`);
    
    return templateManager;
    
  } catch (error) {
    throw new Error(`模板管理器测试失败: ${error.message}`);
  }
}

async function testWeeklyReportGenerator() {
  try {
    log.info('初始化周报生成器...');
    
    const generator = new WeeklyReportGenerator({
      defaultTemplate: 'internet',
      debug: true,
      ai: {
        enabled: false // 测试时不使用AI
      }
    });
    
    // 测试数据
    const testData = {
      userName: '测试用户',
      template: 'internet',
      completedWorks: [
        {
          title: '项目框架搭建',
          completion: '完成项目基础框架和目录结构',
          results: '创建了12个核心文件，代码行数约200行',
          value: '为后续开发奠定坚实基础'
        },
        {
          title: '核心功能开发',
          completion: '实现周报生成器核心类',
          results: '完成WeeklyReportGenerator类，包含10个核心方法',
          value: '提供完整的周报生成能力'
        }
      ],
      problems: [
        {
          description: '依赖包版本冲突',
          solution: '更新package.json，锁定兼容版本',
          result: '问题已解决，所有依赖正常安装',
          learnings: '需要定期检查依赖兼容性'
        }
      ],
      nextWeekPlans: [
        {
          title: '用户界面开发',
          goal: '开发交互式命令行界面',
          expectedResults: '提供更友好的用户交互体验',
          schedule: '下周前三天完成'
        }
      ],
      supportNeeds: [
        {
          need: '测试环境',
          details: '需要测试服务器部署环境',
          expectedTime: '尽快提供',
          contact: '运维团队'
        }
      ]
    };
    
    // 生成周报
    log.info('生成测试周报...');
    const report = await generator.generate(testData, {
      format: 'markdown'
    });
    
    log.success('周报生成成功！');
    console.log('\n生成的周报预览:');
    console.log('='.repeat(60));
    console.log(report.substring(0, 500) + '...');
    console.log('='.repeat(60));
    
    // 测试批量生成
    log.info('测试批量生成...');
    const batchData = [
      { ...testData, userName: '用户A', template: 'sales' },
      { ...testData, userName: '用户B', template: 'education' },
      { ...testData, userName: '用户C', template: 'technical' }
    ];
    
    const batchResults = await generator.generateBatch(batchData);
    log.success(`批量生成完成: 成功 ${batchResults.filter(r => r.success).length} 个，失败 ${batchResults.filter(r => !r.success).length} 个`);
    
    return generator;
    
  } catch (error) {
    throw new Error(`周报生成器测试失败: ${error.message}`);
  }
}

async function testIntegration() {
  try {
    log.info('集成测试: 模板管理器 + 周报生成器');
    
    // 初始化模板管理器
    const templateManager = new TemplateManager({
      templatesPath: './templates'
    });
    
    await templateManager.loadAllTemplates();
    const templates = templateManager.getAllTemplates();
    
    // 使用模板配置初始化生成器
    const generator = new WeeklyReportGenerator({
      templates: templates,
      defaultTemplate: 'technical',
      debug: false
    });
    
    // 测试所有模板
    const templateNames = Object.keys(templates);
    log.info(`测试所有 ${templateNames.length} 个模板...`);
    
    for (const templateName of templateNames) {
      try {
        const testData = {
          userName: `测试用户_${templateName}`,
          template: templateName,
          completedWorks: [
            {
              title: `${templateName}模板测试`,
              completion: '完成模板功能测试',
              results: '模板加载和生成正常',
              value: '验证模板可用性'
            }
          ]
        };
        
        const report = await generator.generate(testData);
        log.success(`模板 ${templateName} 测试通过`);
        
      } catch (error) {
        log.error(`模板 ${templateName} 测试失败: ${error.message}`);
      }
    }
    
    // 测试自定义模板
    log.info('测试自定义模板功能...');
    
    const customTemplate = {
      name: '自定义测试模板',
      sections: ['自定义章节1', '自定义章节2', '自定义章节3'],
      keywords: ['自定义', '测试', '模板'],
      format: 'markdown'
    };
    
    generator.addTemplate('custom', customTemplate);
    
    const customData = {
      userName: '自定义用户',
      template: 'custom',
      completedWorks: [
        {
          title: '自定义功能测试',
          completion: '完成自定义模板测试',
          results: '自定义模板工作正常',
          value: '验证模板扩展性'
        }
      ]
    };
    
    const customReport = await generator.generate(customData);
    log.success('自定义模板测试通过');
    
    // 显示可用模板
    const availableTemplates = generator.getAvailableTemplates();
    console.log('\n所有可用模板:');
    availableTemplates.forEach(template => {
      console.log(`  - ${template.name}: ${template.displayName}`);
    });
    
    log.success('集成测试完成！');
    
  } catch (error) {
    throw new Error(`集成测试失败: ${error.message}`);
  }
}

// 运行测试
if (require.main === module) {
  testCoreFunctionality()
    .then(() => {
      console.log('\n' + '='.repeat(60));
      console.log('🎉 核心功能测试全部完成！');
      console.log('='.repeat(60));
      console.log('\n下一步:');
      console.log('1. 运行测试: node test-core.js');
      console.log('2. 集成到主程序');
      console.log('3. 添加更多高级功能');
    })
    .catch(error => {
      console.error('\n❌ 测试失败:', error.message);
      process.exit(1);
    });
}

module.exports = {
  testCoreFunctionality,
  testTemplateManager,
  testWeeklyReportGenerator,
  testIntegration
};