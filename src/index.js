#!/usr/bin/env node

/**
 * AI周报生成器 - 完整版项目入口文件
 * 集成所有核心功能
 */

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');

// 导入核心模块
const WeeklyReportGenerator = require('./core/generator');
const TemplateManager = require('./templates/manager');
const { Logger, defaultLogger } = require('./utils/logger');
const { ConfigManager, defaultConfigManager } = require('./utils/config');

// 创建命令行程序
const program = new Command();

// 程序基本信息
program
  .name('ai-weekly-report')
  .description('AI周报自动生成器 - 基于OpenClaw的职场效率工具')
  .version('1.0.0');

// 全局选项
program
  .option('-c, --config <path>', '配置文件路径')
  .option('-l, --log-level <level>', '日志级别 (error, warn, info, debug)', 'info')
  .option('--no-color', '禁用彩色输出')
  .option('--verbose', '详细输出模式');

// 显示欢迎信息
function showWelcome(config) {
  console.log(chalk.cyan('='.repeat(60)));
  console.log(chalk.cyan.bold(`🎯 ${config.app.name} v${config.app.version}`));
  console.log(chalk.cyan('='.repeat(60)));
  console.log(chalk.gray(`环境: ${config.app.environment} | 时间: ${new Date().toLocaleString()}`));
  console.log();
}

// 生成周报命令
program
  .command('generate')
  .description('生成周报')
  .option('-n, --name <name>', '用户姓名', '用户')
  .option('-t, --template <template>', '模板名称', 'internet')
  .option('-o, --output <path>', '输出文件路径')
  .option('-f, --format <format>', '输出格式 (markdown, html)', 'markdown')
  .option('--no-save', '不保存到文件，只输出到控制台')
  .action(async (options) => {
    const logger = defaultLogger;
    const config = defaultConfigManager.config;
    
    logger.info('开始生成周报...');
    
    try {
      // 创建周报生成器
      const generator = new WeeklyReportGenerator({
        templatesPath: config.templates?.custom_path || './templates',
        outputPath: config.output?.save_path || './reports',
        defaultTemplate: options.template
      });
      
      // 示例数据（实际应用中可以从文件或交互式输入获取）
      const reportData = {
        userName: options.name,
        template: options.template,
        completedWorks: [
          {
            title: 'AI周报生成器开发',
            completion: '完成核心功能开发',
            results: '实现了5个行业模板和完整的生成逻辑',
            value: '为职场效率提升提供工具支持'
          },
          {
            title: '项目文档编写',
            completion: '完成技术文档和用户指南',
            results: '创建了完整的项目文档体系',
            value: '便于用户理解和使用产品'
          }
        ],
        problems: [
          {
            description: '依赖安装过程中遇到版本兼容性问题',
            solution: '调整依赖版本，使用更稳定的版本组合',
            result: '问题已解决，所有功能正常',
            learnings: '需要更严格的依赖版本管理'
          }
        ],
        nextWeekPlans: [
          {
            title: 'AI集成功能开发',
            goal: '集成OpenAI API进行内容优化',
            expectedResults: '生成更高质量的周报内容',
            schedule: '下周内完成'
          },
          {
            title: '用户界面优化',
            goal: '改进命令行交互体验',
            expectedResults: '更友好的用户界面',
            schedule: '3天内完成'
          }
        ],
        supportNeeds: [
          {
            need: '测试用户反馈',
            details: '需要更多真实用户测试和反馈',
            expectedTime: '尽快开始',
            contact: '产品团队'
          }
        ]
      };
      
      // 生成周报
      const result = await generator.generate(reportData, {
        format: options.format,
        saveToFile: options.save,
        filename: options.output
      });
      
      if (result.success) {
        logger.success('周报生成完成！');
        
        // 显示生成的周报
        console.log();
        console.log(chalk.cyan('='.repeat(50)));
        console.log(chalk.cyan.bold('📄 生成的周报:'));
        console.log(chalk.cyan('='.repeat(50)));
        console.log(result.report);
        console.log(chalk.cyan('='.repeat(50)));
        
        if (result.filePath) {
          logger.info(`文件已保存: ${result.filePath}`);
        }
        
        // 显示分析结果
        console.log();
        console.log(chalk.yellow('📊 分析结果:'));
        console.log(`工作数量: ${result.analysis.workCount}`);
        console.log(`问题数量: ${result.analysis.problemCount}`);
        console.log(`效率分数: ${result.analysis.efficiencyScore}/200`);
        
      } else {
        logger.error('周报生成失败:', result.error);
      }
      
    } catch (error) {
      logger.error('生成周报时出错:', error);
    }
  });

// 交互式生成命令
program
  .command('interactive')
  .description('交互式生成周报')
  .action(async () => {
    const logger = defaultLogger;
    const inquirer = require('inquirer');
    
    logger.info('启动交互式周报生成...');
    
    try {
      // 创建模板管理器
      const templateManager = new TemplateManager();
      const templates = templateManager.getAllTemplates();
      
      // 交互式提问
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'userName',
          message: '请输入您的姓名:',
          default: '用户'
        },
        {
          type: 'list',
          name: 'template',
          message: '请选择行业模板:',
          choices: templates.map(t => ({ name: `${t.name} (${t.id})`, value: t.id })),
          default: 'internet'
        },
        {
          type: 'input',
          name: 'workCount',
          message: '本周完成了多少项主要工作?',
          default: '3',
          validate: (input) => {
            const num = parseInt(input);
            return !isNaN(num) && num >= 0 ? true : '请输入有效的数字';
          }
        },
        {
          type: 'confirm',
          name: 'hasProblems',
          message: '本周是否遇到了问题?',
          default: false
        },
        {
          type: 'input',
          name: 'nextPlanCount',
          message: '下周计划完成多少项工作?',
          default: '3',
          validate: (input) => {
            const num = parseInt(input);
            return !isNaN(num) && num >= 0 ? true : '请输入有效的数字';
          }
        },
        {
          type: 'list',
          name: 'format',
          message: '请选择输出格式:',
          choices: [
            { name: 'Markdown (.md)', value: 'markdown' },
            { name: 'HTML (.html)', value: 'html' }
          ],
          default: 'markdown'
        }
      ]);
      
      // 根据回答生成周报数据
      const workCount = parseInt(answers.workCount);
      const nextPlanCount = parseInt(answers.nextPlanCount);
      
      const reportData = {
        userName: answers.userName,
        template: answers.template,
        completedWorks: Array.from({ length: workCount }, (_, i) => ({
          title: `工作项目 ${i + 1}`,
          completion: '已完成',
          results: '达到预期目标',
          value: '为团队/项目做出贡献'
        })),
        problems: answers.hasProblems ? [
          {
            description: '遇到了一些技术挑战',
            solution: '通过研究和协作解决了问题',
            result: '问题已成功解决',
            learnings: '积累了宝贵的技术经验'
          }
        ] : [],
        nextWeekPlans: Array.from({ length: nextPlanCount }, (_, i) => ({
          title: `下周计划 ${i + 1}`,
          goal: '完成相关工作',
          expectedResults: '提升效率和质量',
          schedule: '下周内完成'
        })),
        supportNeeds: []
      };
      
      // 创建周报生成器
      const config = defaultConfigManager.config;
      const generator = new WeeklyReportGenerator({
        outputPath: config.output?.save_path || './reports',
        defaultTemplate: answers.template
      });
      
      // 生成周报
      const result = await generator.generate(reportData, {
        format: answers.format,
        saveToFile: true
      });
      
      if (result.success) {
        logger.success('周报生成完成！');
        logger.info(`文件已保存: ${result.filePath}`);
        
        // 询问是否打开文件
        const { openFile } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'openFile',
            message: '是否打开生成的周报文件?',
            default: false
          }
        ]);
        
        if (openFile) {
          const open = require('open');
          await open(result.filePath);
        }
      } else {
        logger.error('周报生成失败:', result.error);
      }
      
    } catch (error) {
      logger.error('交互式生成失败:', error);
    }
  });

// 模板管理命令
program
  .command('template')
  .description('管理模板')
  .option('-l, --list', '列出所有模板')
  .option('-v, --view <id>', '查看模板详情')
  .option('-s, --search <query>', '搜索模板')
  .option('--create', '创建新模板')
  .option('--export <id>', '导出模板')
  .option('--import <file>', '导入模板')
  .action(async (options) => {
    const logger = defaultLogger;
    
    try {
      const templateManager = new TemplateManager();
      
      if (options.list) {
        const templates = templateManager.getAllTemplates();
        
        console.log(chalk.cyan.bold('📋 可用模板:'));
        console.log(chalk.cyan('='.repeat(50)));
        
        templates.forEach(template => {
          console.log(chalk.green(`• ${template.name}`));
          console.log(`  ID: ${template.id}`);
          console.log(`  描述: ${template.description || '无描述'}`);
          console.log(`  版本: ${template.version}`);
          console.log(`  章节数: ${template.sections}`);
          console.log(`  加载时间: ${new Date(template.loadedAt).toLocaleString()}`);
          console.log();
        });
        
        console.log(`总计: ${templates.length} 个模板`);
        
      } else if (options.view) {
        const template = templateManager.getTemplate(options.view);
        
        console.log(chalk.cyan.bold(`📄 模板详情: ${template.name}`));
        console.log(chalk.cyan('='.repeat(50)));
        
        console.log(`ID: ${template.id}`);
        console.log(`描述: ${template.description}`);
        console.log(`版本: ${template.version}`);
        console.log(`作者: ${template.author}`);
        
        console.log(chalk.yellow('\n📑 章节:'));
        template.sections.forEach(section => {
          console.log(`  • ${section.title} (${section.id}) ${section.required ? '[必填]' : '[可选]'}`);
        });
        
        if (template.keywords && template.keywords.length > 0) {
          console.log(chalk.yellow('\n🔑 关键词:'));
          console.log(`  ${template.keywords.join(', ')}`);
        }
        
        console.log(chalk.yellow('\n📝 格式:'));
        console.log(`  标题: ${template.format?.title}`);
        
      } else if (options.search) {
        const results = templateManager.searchTemplates(options.search);
        
        console.log(chalk.cyan.bold(`🔍 搜索结果: "${options.search}"`));
        console.log(chalk.cyan('='.repeat(50)));
        
        if (results.length === 0) {
          console.log('未找到匹配的模板');
        } else {
          results.forEach(result => {
            console.log(chalk.green(`• ${result.name} (分数: ${result.searchScore})`));
            console.log(`  ID: ${result.id}`);
            console.log(`  描述: ${result.description}`);
            console.log();
          });
        }
        
      } else if (options.create) {
        const inquirer = require('inquirer');
        
        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'id',
            message: '模板ID (英文，不含空格):',
            validate: (input) => {
              return /^[a-z0-9_-]+$/.test(input) ? true : 'ID只能包含小写字母、数字、下划线和连字符';
            }
          },
          {
            type: 'input',
            name: 'name',
            message: '模板名称:',
            default: (answers) => `${answers.id}模板`
          },
          {
            type: 'input',
            name: 'description',
            message: '模板描述:'
          }
        ]);
        
        // 创建基础模板
        const templateData = {
          id: answers.id,
          name: answers.name,
          description: answers.description,
          version: '1.0.0',
          author: '用户创建',
          sections: [
            { id: 'completed_works', title: '本周完成工作', required: true },
            { id: 'next_plans', title: '下周计划', required: true }
          ],
          keywords: ['自定义模板']
        };
        
        const createdTemplate = templateManager.createTemplate(templateData);
        logger.success(`模板创建成功: ${createdTemplate.name}`);
        
      } else {
        // 默认显示模板列表
        const templates = templateManager.getAllTemplates();
        
        console.log(chalk.yellow('📋 模板管理命令:'));
        console.log('  --list             列出所有模板');
        console.log('  --view <id>        查看模板详情');
        console.log('  --search <query>   搜索模板');
        console.log('  --create           创建新模板');
        console.log('  --export <id>      导出模板');
        console.log('  --import <file>    导入模板');
        console.log();
        console.log(`当前有 ${templates.length} 个可用模板`);
      }
      
    } catch (error) {
      logger.error('模板管理失败:', error);
    }
  });

// 配置管理命令
program
  .command('config')
  .description('管理配置')
  .option('-l, --list', '显示当前配置')
  .option('-g, --get <key>', '获取配置值')
  .option('-s, --set <key=value>', '设置配置项')
  .option('-r, --reload', '重新加载配置')
  .option('--summary', '显示配置摘要')
  .option('--export <format>', '导出配置 (yaml, json)')
  .action((options) => {
    const logger = defaultLogger;
    const configManager = defaultConfigManager;
    
    try {
      if (options.list) {
        const config = configManager.config;
        console.log(chalk.cyan.bold('⚙️ 当前配置:'));
        console.log(chalk.cyan('='.repeat(50)));
        console.log(JSON.stringify(config, null, 2));
        
      } else if (options.get) {
        const value = configManager.get(options.get);
        console.log(chalk.cyan(`${options.get} = ${JSON.stringify(value)}`));
        
      } else if (options.set) {
        const [key, value] = options.set.split('=');
        if (key && value !== undefined) {
          configManager.set(key, value);
          logger.success(`配置已更新: ${key} = ${value}`);
        } else {
          logger.error('无效的设置格式，请使用 key=value 格式');
        }
        
      } else if (options.reload) {
        configManager.reload();
        logger.success('配置已重新加载');
        
      } else if (options.summary) {
        const summary = configManager.getSummary();
        console.log(chalk.cyan.bold('📊 配置摘要:'));
        console.log(chalk.cyan('='.repeat(50)));
        console.log(JSON.stringify(summary, null, 2));
        
      } else if (options.export) {
        const exported = configManager.export(options.export);
        console.log(exported);
        
      } else {
        // 默认显示配置摘要
        const summary = configManager.getSummary();
        console.log(chalk.yellow('⚙️ 配置管理命令:'));
        console.log('  --list                显示完整配置');
        console.log('  --get <key>          获取配置值');
        console.log('  --set <key=value>    设置配置项');
        console.log('  --reload             重新加载配置');
        console.log('  --summary            显示配置摘要');
        console.log('  --export <format>    导出配置');
        console.log();
        console.log(`当前环境: ${summary.environment}`);
        console.log(`应用名称: ${summary.app?.name || '未设置'}`);
      }
      
    } catch (error) {
      logger.error('配置管理失败:', error);
    }
  });

// 批量生成命令
program
  .command('batch')
  .description('批量生成周报')
  .option('-f, --file <path>', '数据文件路径 (JSON或CSV)')
  .option('-t, --template <template>', '模板名称', 'internet')
  .option('-o, --output-dir <dir>', '输出目录')
  .action(async (options) => {
    const logger = defaultLogger;
    
    logger.info('开始批量生成周报...');
    
    try {
      const config = defaultConfigManager.config;
      const generator = new Weekly