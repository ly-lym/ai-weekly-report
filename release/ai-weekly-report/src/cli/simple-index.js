#!/usr/bin/env node

/**
 * AI周报生成器 - 简化版主入口
 * 不使用chalk，兼容性更好
 */

const { Command } = require('commander');
const path = require('path');
const fs = require('fs');

// 导入功能模块
const WeeklyReportGenerator = require('../core/generator');
const TemplateManager = require('../templates/manager');

// 创建命令行程序
const program = new Command();

// 程序基本信息
program
  .name('weekly-report')
  .description('AI周报生成器 - 专业的职场效率工具')
  .version('1.0.0');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// 显示欢迎信息
function showWelcome() {
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.cyan}🎯 AI周报生成器 v1.0.0${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log();
}

// 快速生成命令
program
  .command('generate')
  .description('快速生成周报')
  .requiredOption('-n, --name <name>', '用户姓名')
  .option('-t, --template <template>', '模板名称', 'internet')
  .option('-o, --output <path>', '输出文件路径')
  .action(async (options) => {
    showWelcome();
    
    try {
      console.log(`${colors.blue}正在生成周报...${colors.reset}`);
      
      // 初始化生成器
      const templateManager = new TemplateManager({
        templatesPath: './templates'
      });
      
      await templateManager.loadAllTemplates();
      const templates = templateManager.getAllTemplates();
      
      const generator = new WeeklyReportGenerator({
        templates: templates,
        defaultTemplate: options.template
      });
      
      // 准备数据
      const data = {
        userName: options.name,
        template: options.template,
        completedWorks: [
          {
            title: '日常工作',
            completion: '按计划完成',
            results: '达到预期目标',
            value: '保持工作正常运转'
          }
        ],
        nextWeekPlans: [
          {
            title: '继续推进工作',
            goal: '完成既定任务',
            expectedResults: '保持工作进度',
            schedule: '下周内完成'
          }
        ]
      };
      
      // 生成周报
      const report = await generator.generate(data);
      
      console.log(`${colors.green}✅ 周报生成成功！${colors.reset}`);
      console.log();
      
      // 输出或保存
      if (options.output) {
        const outputDir = path.dirname(options.output);
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }
        
        fs.writeFileSync(options.output, report, 'utf8');
        console.log(`${colors.blue}📁 已保存到: ${options.output}${colors.reset}`);
      } else {
        console.log(`${colors.cyan}生成的周报：${colors.reset}`);
        console.log('='.repeat(60));
        console.log(report);
        console.log('='.repeat(60));
      }
      
    } catch (error) {
      console.error(`${colors.red}❌ 生成失败: ${error.message}${colors.reset}`);
      process.exit(1);
    }
  });

// 模板管理命令
program
  .command('template')
  .description('管理模板')
  .option('-l, --list', '列出所有模板')
  .option('-v, --view <name>', '查看模板详情')
  .action(async (options) => {
    showWelcome();
    
    try {
      const templateManager = new TemplateManager({
        templatesPath: './templates'
      });
      
      await templateManager.loadAllTemplates();
      
      if (options.list) {
        // 列出模板
        const templateList = templateManager.getTemplateList();
        
        console.log(`${colors.blue}📂 可用模板：${colors.reset}`);
        console.log();
        
        templateList.forEach(template => {
          console.log(`${colors.magenta}  ${template.name}${colors.reset}`);
          console.log(`     标识: ${template.id}`);
          console.log(`     描述: ${template.description}`);
          console.log(`     章节: ${template.sections}个`);
          console.log(`     关键词: ${template.keywords}个`);
          console.log(`     格式: ${template.format}`);
          console.log();
        });
        
        console.log(`${colors.blue}共 ${templateList.length} 个模板${colors.reset}`);
        
      } else if (options.view) {
        // 查看模板详情
        const template = templateManager.getTemplate(options.view);
        
        console.log(`${colors.blue}📄 模板详情: ${template.name}${colors.reset}`);
        console.log('='.repeat(50));
        console.log();
        
        console.log(`${colors.blue}基本信息：${colors.reset}`);
        console.log(`  名称: ${template.name}`);
        console.log(`  描述: ${template.description || '无描述'}`);
        console.log(`  格式: ${template.format || 'markdown'}`);
        console.log(`  版本: ${template.metadata?.version || '1.0.0'}`);
        console.log();
        
        console.log(`${colors.blue}章节结构：${colors.reset}`);
        template.sections.forEach((section, index) => {
          console.log(`  ${index + 1}. ${section}`);
        });
        console.log();
        
        if (template.keywords && template.keywords.length > 0) {
          console.log(`${colors.blue}关键词：${colors.reset}`);
          console.log(`  ${template.keywords.join(', ')}`);
          console.log();
        }
        
      } else {
        console.log(`${colors.blue}请指定操作，例如：${colors.reset}`);
        console.log('  weekly-report template --list');
        console.log('  weekly-report template --view internet');
      }
      
    } catch (error) {
      console.error(`${colors.red}❌ 模板管理失败: ${error.message}${colors.reset}`);
      process.exit(1);
    }
  });

// 配置管理命令
program
  .command('config')
  .description('管理系统配置')
  .option('-s, --show', '显示当前配置')
  .action(async (options) => {
    showWelcome();
    
    try {
      if (options.show) {
        // 显示配置
        const config = {
          app: {
            name: 'AI周报助手',
            version: '1.0.0',
            environment: 'development'
          },
          paths: {
            templates: './templates',
            reports: './reports',
            data: './data',
            workspace: process.cwd()
          },
          features: {
            aiEnabled: false,
            batchSupport: true,
            interactiveMode: true
          }
        };
        
        console.log(`${colors.blue}⚙️ 当前系统配置：${colors.reset}`);
        console.log(JSON.stringify(config, null, 2));
        
      } else {
        console.log(`${colors.blue}请指定操作，例如：${colors.reset}`);
        console.log('  weekly-report config --show');
      }
      
    } catch (error) {
      console.error(`${colors.red}❌ 配置管理失败: ${error.message}${colors.reset}`);
      process.exit(1);
    }
  });

// 帮助命令
program
  .command('help')
  .description('显示详细帮助信息')
  .action(() => {
    showWelcome();
    
    console.log(`${colors.blue}📖 使用方式：${colors.reset}`);
    console.log();
    console.log('  1. 快速生成周报:');
    console.log('     weekly-report generate --name "姓名" --template internet');
    console.log();
    console.log('  2. 管理模板:');
    console.log('     weekly-report template --list');
    console.log('     weekly-report template --view internet');
    console.log();
    console.log('  3. 系统配置:');
    console.log('     weekly-report config --show');
    console.log();
    console.log(`${colors.blue}更多功能正在开发中...${colors.reset}`);
  });

// 错误处理
program.showHelpAfterError();
program.showSuggestionAfterError();

// 如果没有提供子命令，显示帮助
if (!process.argv.slice(2).length) {
  showWelcome();
  console.log(`${colors.blue}请指定命令，例如：${colors.reset}`);
  console.log('  weekly-report generate --name "姓名" --template internet');
  console.log('  weekly-report template --list');
  console.log('  weekly-report help');
  console.log();
  program.help();
}

// 解析命令行参数
program.parseAsync(process.argv).catch(error => {
  console.error(`${colors.red}❌ 程序运行失败: ${error.message}${colors.reset}`);
  process.exit(1);
});