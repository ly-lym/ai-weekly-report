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
      
      // 示例数据
      const reportData = {
        userName: options.name,
        template: options.template,
        completedWorks: [
          {
            title: 'AI周报生成器开发',
            completion: '完成核心功能开发',
            results: '实现了5个行业模板和完整的生成逻辑',
            value: '为职场效率提升提供工具支持'
          }
        ],
        problems: [],
        nextWeekPlans: [
          {
            title: '功能优化',
            goal: '改进用户体验',
            expectedResults: '更友好的界面',
            schedule: '下周完成'
          }
        ],
        supportNeeds: []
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
        
      } else {
        logger.error('周报生成失败:', result.error);
      }
      
    } catch (error) {
      logger.error('生成周报时出错:', error);
    }
  });

// 模板管理命令
program
  .command('template')
  .description('管理模板')
  .option('-l, --list', '列出所有模板')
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
          console.log();
        });
        
        console.log(`总计: ${templates.length} 个模板`);
        
      } else {
        const templates = templateManager.getAllTemplates();
        console.log(chalk.yellow('📋 模板管理命令:'));
        console.log('  --list             列出所有模板');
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
  .action((options) => {
    const logger = defaultLogger;
    const configManager = defaultConfigManager;
    
    try {
      if (options.list) {
        const config = configManager.config;
        console.log(chalk.cyan.bold('⚙️ 当前配置:'));
        console.log(chalk.cyan('='.repeat(50)));
        console.log(JSON.stringify(config, null, 2));
        
      } else {
        const summary = configManager.getSummary();
        console.log(chalk.yellow('⚙️ 配置管理命令:'));
        console.log('  --list                显示完整配置');
        console.log();
        console.log(`当前环境: ${summary.environment}`);
        console.log(`应用名称: ${summary.app?.name || '未设置'}`);
      }
      
    } catch (error) {
      logger.error('配置管理失败:', error);
    }
  });

// 帮助命令（默认）
program
  .command('help')
  .description('显示帮助信息')
  .action(() => {
    program.help();
  });

// 错误处理
program.showHelpAfterError();
program.showSuggestionAfterError();

// 主函数
async function main() {
  try {
    // 解析全局选项
    program.parse(process.argv);
    const globalOptions = program.opts();
    
    // 设置日志级别
    if (globalOptions.logLevel) {
      defaultLogger.setLevel(globalOptions.logLevel);
    }
    
    // 禁用彩色输出
    if (!globalOptions.color) {
      chalk.level = 0;
    }
    
    // 加载配置
    if (globalOptions.config) {
      defaultConfigManager.options.configDir = path.dirname(globalOptions.config);
      defaultConfigManager.options.defaultConfig = path.basename(globalOptions.config);
      defaultConfigManager.reload();
    }
    
    const config = defaultConfigManager.config;
    
    // 显示欢迎信息（如果没有子命令）
    if (!process.argv.slice(2).length) {
      showWelcome(config);
      program.help();
    }
    
  } catch (error) {
    console.error(chalk.red('❌ 应用启动失败:'), error.message);
    if (program.opts().verbose) {
      console.error(chalk.gray(error.stack));
    }
    process.exit(1);
  }
}

// 优雅退出处理
process.on('SIGINT', () => {
  console.log(chalk.yellow('\n👋 收到退出信号，正在关闭应用...'));
  defaultConfigManager.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log(chalk.yellow('\n🔚 收到终止信号，正在关闭应用...'));
  defaultConfigManager.close();
  process.exit(0);
});

// 启动应用
if (require.main === module) {
  main();
}

module.exports = {
  WeeklyReportGenerator,
  TemplateManager,
  Logger,
  ConfigManager,
  program
};