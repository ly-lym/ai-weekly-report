#!/usr/bin/env node

/**
 * AI周报生成器 - 主入口文件
 * 提供多种使用方式：交互式界面、命令行、API
 */

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs');

// 导入功能模块
const InteractiveCLI = require('./interactive');
const WeeklyReportGenerator = require('../core/generator');
const TemplateManager = require('../templates/manager');

// 创建命令行程序
const program = new Command();

// 程序基本信息
program
  .name('weekly-report')
  .description('AI周报生成器 - 专业的职场效率工具')
  .version('1.0.0');

// 颜色主题 - 直接使用chalk
const theme = {
  primary: chalk.cyan,
  success: chalk.green,
  warning: chalk.yellow,
  error: chalk.red,
  info: chalk.blue,
  highlight: chalk.magenta
};

// 显示欢迎信息
function showWelcome() {
  console.log(theme.primary('='.repeat(60)));
  console.log(theme.primary('🎯 AI周报生成器 v1.0.0'));
  console.log(theme.primary('='.repeat(60)));
  console.log();
}

// 显示帮助信息
function showHelp() {
  console.log(theme.info('📖 使用方式：'));
  console.log();
  console.log('  1. 交互式界面（推荐）:');
  console.log('     weekly-report interactive');
  console.log();
  console.log('  2. 命令行快速生成:');
  console.log('     weekly-report generate --name "姓名" --template internet');
  console.log();
  console.log('  3. 批量生成:');
  console.log('     weekly-report batch --file data.json --output-dir reports');
  console.log();
  console.log('  4. 模板管理:');
  console.log('     weekly-report template list');
  console.log('     weekly-report template create');
  console.log();
  console.log('  5. 系统配置:');
  console.log('     weekly-report config show');
  console.log('     weekly-report config set --key value');
  console.log();
}

// 交互式界面命令
program
  .command('interactive')
  .description('启动交互式界面（推荐新手使用）')
  .option('--debug', '启用调试模式')
  .action(async (options) => {
    showWelcome();
    console.log(theme.info('启动交互式界面...'));
    console.log();
    
    const cli = new InteractiveCLI({
      debug: options.debug
    });
    
    await cli.run();
  });

// 快速生成命令
program
  .command('generate')
  .description('快速生成周报')
  .requiredOption('-n, --name <name>', '用户姓名')
  .option('-t, --template <template>', '模板名称', 'internet')
  .option('-d, --data <json>', 'JSON格式的工作数据')
  .option('-o, --output <path>', '输出文件路径')
  .option('--ai', '启用AI优化')
  .action(async (options) => {
    showWelcome();
    
    try {
      console.log(theme.info('正在生成周报...'));
      
      // 初始化生成器
      const templateManager = new TemplateManager({
        templatesPath: './templates'
      });
      
      await templateManager.loadAllTemplates();
      const templates = templateManager.getAllTemplates();
      
      const generator = new WeeklyReportGenerator({
        templates: templates,
        defaultTemplate: options.template,
        ai: { enabled: options.ai || false }
      });
      
      // 准备数据
      let data;
      if (options.data) {
        try {
          data = JSON.parse(options.data);
        } catch (error) {
          throw new Error(`JSON数据解析失败: ${error.message}`);
        }
      } else {
        // 默认数据
        data = {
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
      }
      
      // 确保必要字段
      data.userName = options.name;
      data.template = options.template;
      
      // 生成周报
      const report = await generator.generate(data);
      
      console.log(theme.success('✅ 周报生成成功！'));
      console.log();
      
      // 输出或保存
      if (options.output) {
        const outputDir = path.dirname(options.output);
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }
        
        fs.writeFileSync(options.output, report, 'utf8');
        console.log(theme.info(`📁 已保存到: ${options.output}`));
      } else {
        console.log(theme.primary('生成的周报：'));
        console.log('='.repeat(60));
        console.log(report);
        console.log('='.repeat(60));
      }
      
    } catch (error) {
      console.error(theme.error(`❌ 生成失败: ${error.message}`));
      process.exit(1);
    }
  });

// 批量生成命令
program
  .command('batch')
  .description('批量生成周报')
  .requiredOption('-f, --file <path>', '数据文件路径（JSON或CSV）')
  .option('-o, --output-dir <dir>', '输出目录', './reports/batch')
  .option('--ai', '启用AI优化')
  .action(async (options) => {
    showWelcome();
    
    try {
      console.log(theme.info('开始批量生成...'));
      
      // 检查文件是否存在
      if (!fs.existsSync(options.file)) {
        throw new Error(`文件不存在: ${options.file}`);
      }
      
      // 读取数据文件
      const content = fs.readFileSync(options.file, 'utf8');
      let dataList;
      
      if (options.file.endsWith('.json')) {
        dataList = JSON.parse(content);
      } else if (options.file.endsWith('.csv')) {
        // 简单的CSV解析
        const lines = content.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        dataList = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = values[index] || '';
          });
          return obj;
        });
      } else {
        throw new Error('不支持的文件格式，请使用JSON或CSV格式');
      }
      
      if (!Array.isArray(dataList)) {
        throw new Error('数据文件必须包含数组');
      }
      
      console.log(theme.info(`📊 读取到 ${dataList.length} 条数据`));
      
      // 初始化生成器
      const templateManager = new TemplateManager({
        templatesPath: './templates'
      });
      
      await templateManager.loadAllTemplates();
      const templates = templateManager.getAllTemplates();
      
      const generator = new WeeklyReportGenerator({
        templates: templates,
        ai: { enabled: options.ai || false }
      });
      
      // 创建输出目录
      if (!fs.existsSync(options.outputDir)) {
        fs.mkdirSync(options.outputDir, { recursive: true });
      }
      
      // 批量生成
      console.log(theme.info('正在批量生成周报...'));
      const results = await generator.generateBatch(dataList);
      
      // 保存结果
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;
      
      console.log();
      console.log(theme.success(`📈 批量生成完成！`));
      console.log(`  ✅ 成功: ${successCount} 份`);
      console.log(`  ❌ 失败: ${failCount} 份`);
      console.log();
      
      // 保存成功的周报
      if (successCount > 0) {
        results.filter(r => r.success).forEach(result => {
          const fileName = `${result.userName || 'anonymous'}_${result.template || 'default'}_${Date.now()}.md`;
          const filePath = path.join(options.outputDir, fileName);
          fs.writeFileSync(filePath, result.report, 'utf8');
        });
        
        console.log(theme.info(`📁 周报已保存到: ${options.outputDir}`));
      }
      
      // 保存结果报告
      const reportPath = path.join(options.outputDir, 'batch_report.json');
      fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf8');
      console.log(theme.info(`📋 详细报告: ${reportPath}`));
      
      if (failCount > 0) {
        console.log();
        console.log(theme.warning('⚠️ 失败详情：'));
        results.filter(r => !r.success).forEach(result => {
          console.log(`  - ${result.userName || '匿名用户'}: ${result.error}`);
        });
      }
      
    } catch (error) {
      console.error(theme.error(`❌ 批量生成失败: ${error.message}`));
      process.exit(1);
    }
  });

// 模板管理命令
program
  .command('template')
  .description('管理模板')
  .option('-l, --list', '列出所有模板')
  .option('-c, --create', '创建新模板')
  .option('-v, --view <name>', '查看模板详情')
  .option('-d, --delete <name>', '删除模板')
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
        
        console.log(theme.info('📂 可用模板：'));
        console.log();
        
        templateList.forEach(template => {
          console.log(theme.highlight(`  ${template.name}`));
          console.log(`     标识: ${template.id}`);
          console.log(`     描述: ${template.description}`);
          console.log(`     章节: ${template.sections}个`);
          console.log(`     关键词: ${template.keywords}个`);
          console.log(`     格式: ${template.format}`);
          console.log();
        });
        
        console.log(theme.info(`共 ${templateList.length} 个模板`));
        
      } else if (options.view) {
        // 查看模板详情
        const template = templateManager.getTemplate(options.view);
        
        console.log(theme.info(`📄 模板详情: ${template.name}`));
        console.log('='.repeat(50));
        console.log();
        
        console.log(theme.info('基本信息：'));
        console.log(`  名称: ${template.name}`);
        console.log(`  描述: ${template.description || '无描述'}`);
        console.log(`  格式: ${template.format || 'markdown'}`);
        console.log(`  版本: ${template.metadata?.version || '1.0.0'}`);
        console.log();
        
        console.log(theme.info('章节结构：'));
        template.sections.forEach((section, index) => {
          console.log(`  ${index + 1}. ${section}`);
        });
        console.log();
        
        if (template.keywords && template.keywords.length > 0) {
          console.log(theme.info('关键词：'));
          console.log(`  ${template.keywords.join(', ')}`);
          console.log();
        }
        
      } else if (options.delete) {
        // 删除模板
        console.log(theme.warning(`⚠️ 确认删除模板 "${options.delete}"？`));
        console.log(theme.warning('此操作不可恢复！'));
        console.log();
        
        // 在实际应用中，这里应该添加确认步骤
        console.log(theme.info('删除功能需要在交互式界面中使用'));
        console.log(theme.info('请运行: weekly-report interactive'));
        
      } else if (options.create) {
        // 创建模板
        console.log(theme.info('创建模板功能需要在交互式界面中使用'));
        console.log(theme.info('请运行: weekly-report interactive'));
        
      } else {
        console.log(theme.info('请指定操作，例如：'));
        console.log('  weekly-report template --list');
        console.log('  weekly-report template --view internet');
        console.log('  weekly-report interactive (更多功能)');
      }
      
    } catch (error) {
      console.error(theme.error(`❌ 模板管理失败: ${error.message}`));
      process.exit(1);
    }
  });

// 配置管理命令
program
  .command('config')
  .description('管理系统配置')
  .option('-s, --show', '显示当前配置')
  .option('--set <key=value>', '设置配置项')
  .option('--reset', '重置为默认配置')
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
        
        console.log(theme.info('⚙️ 当前系统配置：'));
        console.log(JSON.stringify(config, null, 2));
        
      } else if (options.set) {
        // 设置配置
        console.log(theme.info('配置设置功能正在开发中...'));
        console.log(theme.info('目前请在交互式界面中管理配置'));
        
      } else if (options.reset) {
        // 重置配置
        console.log(theme.warning('⚠️ 确认重置所有配置为默认值？'));
        console.log(theme.warning('此操作不可恢复！'));
        console.log();
        
        // 在实际应用中，这里应该添加确认步骤
        console.log(theme.info('重置功能需要在交互式界面中使用'));
        console.log(theme.info('请运行: weekly-report interactive'));
        
      } else {
        console.log(theme.info('请指定操作，例如：'));
        console.log('  weekly-report config --show');
        console.log('  weekly-report interactive (更多功能)');
      }
      
    } catch (error) {
      console.error(theme.error(`❌ 配置管理失败: ${error.message}`));
      process.exit(1);
    }
  });

// 帮助命令
program
  .command('help')
  .description('显示详细帮助信息')
  .action(() => {
    showWelcome();
    showHelp();
  });

// 错误处理
program.showHelpAfterError();
program.showSuggestionAfterError();

// 如果没有提供子命令，显示帮助
if (!process.argv.slice(2).length) {
  showWelcome();
  showHelp();
  program.help();
}

// 解析命令行参数
program.parseAsync(process.argv).catch(error => {
  console.error(chalk.red(`❌ 程序运行失败: ${error.message}`));
  process.exit(1);
});