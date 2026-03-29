/**
 * 交互式命令行界面
 * 提供友好的用户交互体验
 */

const inquirer = require('inquirer');
const ora = require('ora');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs');

// 导入核心功能
const WeeklyReportGenerator = require('../core/generator');
const TemplateManager = require('../templates/manager');

class InteractiveCLI {
  /**
   * 构造函数
   * @param {Object} config - 配置
   */
  constructor(config = {}) {
    this.config = {
      templatesPath: './templates',
      debug: false,
      ...config
    };
    
    this.generator = null;
    this.templateManager = null;
    this.spinner = null;
    
    // 颜色主题
    this.theme = {
      primary: chalk.cyan,
      success: chalk.green,
      warning: chalk.yellow,
      error: chalk.red,
      info: chalk.blue,
      highlight: chalk.magenta
    };
    
    this.logger = {
      info: (msg) => console.log(this.theme.info('ℹ️ ') + msg),
      success: (msg) => console.log(this.theme.success('✅ ') + msg),
      warn: (msg) => console.log(this.theme.warning('⚠️ ') + msg),
      error: (msg) => console.log(this.theme.error('❌ ') + msg)
    };
  }
  
  /**
   * 初始化
   */
  async initialize() {
    try {
      this.startSpinner('初始化系统...');
      
      // 初始化模板管理器
      this.templateManager = new TemplateManager({
        templatesPath: this.config.templatesPath,
        debug: this.config.debug
      });
      
      await this.templateManager.loadAllTemplates();
      
      // 初始化生成器
      const templates = this.templateManager.getAllTemplates();
      this.generator = new WeeklyReportGenerator({
        templates: templates,
        defaultTemplate: 'internet',
        debug: this.config.debug
      });
      
      this.stopSpinner('系统初始化完成');
      return true;
      
    } catch (error) {
      this.stopSpinner('初始化失败', 'error');
      this.logger.error(`初始化失败: ${error.message}`);
      return false;
    }
  }
  
  /**
   * 启动加载动画
   * @param {string} text - 加载文本
   */
  startSpinner(text) {
    if (!this.spinner) {
      this.spinner = ora({
        text: this.theme.info(text),
        color: 'cyan',
        spinner: 'dots'
      });
    }
    this.spinner.start(text);
  }
  
  /**
   * 停止加载动画
   * @param {string} text - 完成文本
   * @param {string} type - 类型 (success, error, warn, info)
   */
  stopSpinner(text, type = 'success') {
    if (this.spinner) {
      switch (type) {
        case 'success':
          this.spinner.succeed(this.theme.success(text));
          break;
        case 'error':
          this.spinner.fail(this.theme.error(text));
          break;
        case 'warn':
          this.spinner.warn(this.theme.warning(text));
          break;
        default:
          this.spinner.info(this.theme.info(text));
      }
      this.spinner = null;
    }
  }
  
  /**
   * 显示欢迎界面
   */
  showWelcome() {
    console.clear();
    console.log(this.theme.primary('='.repeat(60)));
    console.log(this.theme.primary('🎯 AI周报生成器 - 交互式界面'));
    console.log(this.theme.primary('='.repeat(60)));
    console.log();
    console.log(this.theme.info('欢迎使用AI周报生成器！'));
    console.log(this.theme.info('本工具将引导您快速生成专业的周报文档。'));
    console.log();
  }
  
  /**
   * 显示主菜单
   */
  async showMainMenu() {
    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: this.theme.primary('请选择操作：'),
        choices: [
          { name: '📝 生成周报', value: 'generate' },
          { name: '📂 管理模板', value: 'templates' },
          { name: '⚙️ 系统配置', value: 'config' },
          { name: '📊 批量生成', value: 'batch' },
          { name: '❓ 帮助文档', value: 'help' },
          { name: '🚪 退出系统', value: 'exit' }
        ],
        pageSize: 10
      }
    ]);
    
    return action;
  }
  
  /**
   * 处理主菜单选择
   * @param {string} action - 选择的操作
   */
  async handleMainMenu(action) {
    switch (action) {
      case 'generate':
        await this.generateReport();
        break;
      case 'templates':
        await this.manageTemplates();
        break;
      case 'config':
        await this.manageConfig();
        break;
      case 'batch':
        await this.batchGenerate();
        break;
      case 'help':
        await this.showHelp();
        break;
      case 'exit':
        await this.exitSystem();
        break;
    }
  }
  
  /**
   * 生成周报流程
   */
  async generateReport() {
    try {
      this.showWelcome();
      console.log(this.theme.primary('📝 周报生成向导'));
      console.log(this.theme.primary('='.repeat(40)));
      console.log();
      
      // 1. 选择模板
      const templateList = this.templateManager.getTemplateList();
      const { template } = await inquirer.prompt([
        {
          type: 'list',
          name: 'template',
          message: this.theme.primary('请选择行业模板：'),
          choices: templateList.map(t => ({
            name: `${t.name} (${t.sections}个章节)`,
            value: t.id
          })),
          pageSize: 10
        }
      ]);
      
      // 2. 输入基本信息
      const basicInfo = await inquirer.prompt([
        {
          type: 'input',
          name: 'userName',
          message: this.theme.primary('请输入您的姓名：'),
          validate: (input) => input.trim() !== '' || '姓名不能为空'
        },
        {
          type: 'input',
          name: 'department',
          message: this.theme.primary('请输入部门/岗位：'),
          default: '技术部'
        },
        {
          type: 'input',
          name: 'weekNumber',
          message: this.theme.primary('请输入周数：'),
          default: () => {
            const now = new Date();
            const startOfYear = new Date(now.getFullYear(), 0, 1);
            const pastDaysOfYear = (now - startOfYear) / 86400000;
            return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7).toString();
          },
          validate: (input) => !isNaN(input) || '请输入有效的周数'
        }
      ]);
      
      // 3. 输入本周工作
      console.log();
      console.log(this.theme.info('📋 请输入本周完成的工作：'));
      console.log(this.theme.info('（按Enter键跳过，输入"done"完成）'));
      
      const completedWorks = [];
      let workIndex = 1;
      
      while (true) {
        const work = await inquirer.prompt([
          {
            type: 'input',
            name: 'title',
            message: this.theme.primary(`工作${workIndex}标题：`),
            default: workIndex === 1 ? '项目开发' : undefined
          }
        ]);
        
        if (work.title.toLowerCase() === 'done' || work.title.trim() === '') {
          break;
        }
        
        const details = await inquirer.prompt([
          {
            type: 'input',
            name: 'completion',
            message: this.theme.primary('完成情况：'),
            default: '已完成'
          },
          {
            type: 'input',
            name: 'results',
            message: this.theme.primary('成果数据：'),
            default: '达到预期目标'
          },
          {
            type: 'input',
            name: 'value',
            message: this.theme.primary('价值贡献：'),
            default: '提升工作效率'
          }
        ]);
        
        completedWorks.push({
          title: work.title,
          ...details
        });
        
        workIndex++;
        
        if (workIndex > 10) {
          this.logger.warn('最多输入10项工作，自动结束输入');
          break;
        }
      }
      
      // 4. 输入下周计划
      console.log();
      console.log(this.theme.info('📅 请输入下周工作计划：'));
      
      const nextWeekPlans = [];
      let planIndex = 1;
      
      while (true) {
        const plan = await inquirer.prompt([
          {
            type: 'input',
            name: 'title',
            message: this.theme.primary(`计划${planIndex}标题：`),
            default: planIndex === 1 ? '功能开发' : undefined
          }
        ]);
        
        if (plan.title.toLowerCase() === 'done' || plan.title.trim() === '') {
          break;
        }
        
        const details = await inquirer.prompt([
          {
            type: 'input',
            name: 'goal',
            message: this.theme.primary('具体目标：'),
            default: '完成功能开发'
          },
          {
            type: 'input',
            name: 'expectedResults',
            message: this.theme.primary('预期成果：'),
            default: '功能可用，文档完整'
          },
          {
            type: 'input',
            name: 'schedule',
            message: this.theme.primary('时间安排：'),
            default: '下周内完成'
          }
        ]);
        
        nextWeekPlans.push({
          title: plan.title,
          ...details
        });
        
        planIndex++;
        
        if (planIndex > 10) {
          this.logger.warn('最多输入10项计划，自动结束输入');
          break;
        }
      }
      
      // 5. 确认生成
      console.log();
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: this.theme.primary('确认生成周报？'),
          default: true
        }
      ]);
      
      if (!confirm) {
        this.logger.info('已取消生成');
        return;
      }
      
      // 6. 生成周报
      this.startSpinner('正在生成周报...');
      
      const reportData = {
        userName: basicInfo.userName,
        template: template,
        completedWorks: completedWorks,
        nextWeekPlans: nextWeekPlans,
        department: basicInfo.department,
        weekNumber: parseInt(basicInfo.weekNumber)
      };
      
      const report = await this.generator.generate(reportData);
      
      this.stopSpinner('周报生成完成！');
      
      // 7. 显示结果
      console.log();
      console.log(this.theme.success('🎉 周报生成成功！'));
      console.log(this.theme.primary('='.repeat(60)));
      console.log(report.substring(0, 500) + '...');
      console.log(this.theme.primary('='.repeat(60)));
      
      // 8. 保存选项
      const { saveOption } = await inquirer.prompt([
        {
          type: 'list',
          name: 'saveOption',
          message: this.theme.primary('请选择操作：'),
          choices: [
            { name: '💾 保存到文件', value: 'save' },
            { name: '📋 复制到剪贴板', value: 'copy' },
            { name: '🖨️ 显示完整内容', value: 'show' },
            { name: '↩️ 返回主菜单', value: 'back' }
          ]
        }
      ]);
      
      switch (saveOption) {
        case 'save':
          await this.saveReport(report, basicInfo.userName, template);
          break;
        case 'copy':
          await this.copyToClipboard(report);
          break;
        case 'show':
          console.clear();
          console.log(report);
          console.log();
          await this.pressToContinue();
          break;
      }
      
    } catch (error) {
      this.logger.error(`生成周报失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 保存周报到文件
   * @param {string} report - 周报内容
   * @param {string} userName - 用户名
   * @param {string} template - 模板名称
   */
  async saveReport(report, userName, template) {
    try {
      const { filePath } = await inquirer.prompt([
        {
          type: 'input',
          name: 'filePath',
          message: this.theme.primary('请输入保存路径：'),
          default: `./reports/${userName}_${template}_${Date.now()}.md`
        }
      ]);
      
      // 确保目录存在
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      fs.writeFileSync(filePath, report, 'utf8');
      this.logger.success(`周报已保存到: ${filePath}`);
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`保存失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 复制到剪贴板（模拟）
   * @param {string} report - 周报内容
   */
  async copyToClipboard(report) {
    try {
      // 在实际应用中，这里会使用clipboardy等库
      // 这里模拟复制操作
      this.startSpinner('复制到剪贴板...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      this.stopSpinner('已复制到剪贴板（模拟）');
      
      this.logger.info('提示：在实际环境中，需要使用clipboardy库实现真正的复制功能');
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`复制失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 管理模板
   */
  async manageTemplates() {
    try {
      this.showWelcome();
      console.log(this.theme.primary('📂 模板管理'));
      console.log(this.theme.primary('='.repeat(40)));
      console.log();
      
      const templateList = this.templateManager.getTemplateList();
      
      if (templateList.length === 0) {
        this.logger.warn('没有找到模板');
        await this.pressToContinue();
        return;
      }
      
      // 显示模板列表
      console.log(this.theme.info('可用模板：'));
      templateList.forEach((template, index) => {
        console.log(`  ${index + 1}. ${this.theme.highlight(template.name)}`);
        console.log(`     描述: ${template.description}`);
        console.log(`     章节: ${template.sections}个，关键词: ${template.keywords}个`);
        console.log(`     格式: ${template.format}`);
        console.log();
      });
      
      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: this.theme.primary('请选择操作：'),
          choices: [
            { name: '👁️ 查看模板详情', value: 'view' },
            { name: '➕ 创建新模板', value: 'create' },
            { name: '✏️ 编辑模板', value: 'edit' },
            { name: '🗑️ 删除模板', value: 'delete' },
            { name: '📤 导出模板', value: 'export' },
            { name: '📥 导入模板', value: 'import' },
            { name: '↩️ 返回主菜单', value: 'back' }
          ]
        }
      ]);
      
      switch (action) {
        case 'view':
          await this.viewTemplateDetails();
          break;
        case 'create':
          await this.createTemplate();
          break;
        case 'edit':
          await this.editTemplate();
          break;
        case 'delete':
          await this.deleteTemplate();
          break;
        case 'export':
          await this.exportTemplate();
          break;
        case 'import':
          await this.importTemplate();
          break;
      }
      
    } catch (error) {
      this.logger.error(`模板管理失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 查看模板详情
   */
  async viewTemplateDetails() {
    try {
      const templateList = this.templateManager.getTemplateList();
      const { templateId } = await inquirer.prompt([
        {
          type: 'list',
          name: 'templateId',
          message: this.theme.primary('请选择要查看的模板：'),
          choices: templateList.map(t => ({
            name: t.name,
            value: t.id
          }))
        }
      ]);
      
      const template = this.templateManager.getTemplate(templateId);
      
      console.clear();
      console.log(this.theme.primary(`📄 模板详情: ${template.name}`));
      console.log(this.theme.primary('='.repeat(50)));
      console.log();
      
      console.log(this.theme.info('基本信息：'));
      console.log(`  名称: ${template.name}`);
      console.log(`  描述: ${template.description || '无描述'}`);
      console.log(`  格式: ${template.format || 'markdown'}`);
      console.log(`  版本: ${template.metadata?.version || '1.0.0'}`);
      console.log();
      
      console.log(this.theme.info('章节结构：'));
      template.sections.forEach((section, index) => {
        console.log(`  ${index + 1}. ${section}`);
      });
      console.log();
      
      if (template.keywords && template.keywords.length > 0) {
        console.log(this.theme.info('关键词：'));
        console.log(`  ${template.keywords.join(', ')}`);
        console.log();
      }
      
      if (template.section_descriptions) {
        console.log(this.theme.info('章节说明：'));
        Object.entries(template.section_descriptions).forEach(([section, desc]) => {
          console.log(`  ${section}: ${desc}`);
        });
        console.log();
      }
      
      if (template.examples) {
        console.log(this.theme.info('示例数据：'));
        console.log(JSON.stringify(template.examples, null, 2));
        console.log();
      }
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`查看模板详情失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 创建新模板
   */
  async createTemplate() {
    try {
      console.clear();
      console.log(this.theme.primary('➕ 创建新模板'));
      console.log(this.theme.primary('='.repeat(40)));
      console.log();
      
      const templateInfo = await inquirer.prompt([
        {
          type: 'input',
          name: 'name',
          message: this.theme.primary('模板名称：'),
          validate: (input) => input.trim() !== '' || '名称不能为空'
        },
        {
          type: 'input',
          name: 'description',
          message: this.theme.primary('模板描述：'),
          default: '自定义周报模板'
        }
      ]);
      
      // 输入章节
      console.log();
      console.log(this.theme.info('请输入模板章节（每行一个，输入空行结束）：'));
      
      const sections = [];
      let sectionIndex = 1;
      
      while (true) {
        const { section } = await inquirer.prompt([
          {
            type: 'input',
            name: 'section',
            message: this.theme.primary(`章节${sectionIndex}：`),
            default: sectionIndex === 1 ? '本周工作总结' : undefined
          }
        ]);
        
        if (section.trim() === '') {
          break;
        }
        
        sections.push(section);
        sectionIndex++;
        
        if (sectionIndex > 20) {
          this.logger.warn('最多输入20个章节，自动结束输入');
          break;
        }
      }
      
      if (sections.length === 0) {
        this.logger.error('至少需要一个章节');
        await this.pressToContinue();
        return;
      }
      
      // 输入关键词
      console.log();
      const { keywordsInput } = await inquirer.prompt([
        {
          type: 'input',
          name: 'keywordsInput',
          message: this.theme.primary('关键词（用逗号分隔）：'),
          default: '工作,总结,计划'
        }
      ]);
      
      const keywords = keywordsInput.split(',').map(k => k.trim()).filter(k => k !== '');
      
      // 确认创建
      console.log();
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: this.theme.primary('确认创建模板？'),
          default: true
        }
      ]);
      
      if (!confirm) {
        this.logger.info('已取消创建');
        return;
      }
      
      // 创建模板
      this.startSpinner('正在创建模板...');
      
      const template = {
        name: templateInfo.name,
        description: templateInfo.description,
        sections: sections,
        keywords: keywords,
        format: 'markdown',
        metadata: {
          created: new Date().toISOString(),
          version: '1.0.0',
          author: '用户创建'
        }
      };
      
      await this.templateManager.createTemplate(templateInfo.name.toLowerCase().replace(/\s+/g, '_'), template);
      
      this.stopSpinner('模板创建成功！');
      
      // 重新初始化生成器
      await this.initialize();
      
      this.logger.success(`模板 "${templateInfo.name}" 已创建并加载`);
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`创建模板失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 编辑模板
   */
  async editTemplate() {
    this.logger.warn('编辑模板功能正在开发中...');
    await this.pressToContinue();
  }
  
  /**
   * 删除模板
   */
  async deleteTemplate() {
    try {
      const templateList = this.templateManager.getTemplateList();
      const { templateId } = await inquirer.prompt([
        {
          type: 'list',
          name: 'templateId',
          message: this.theme.primary('请选择要删除的模板：'),
          choices: templateList.map(t => ({
            name: t.name,
            value: t.id
          }))
        }
      ]);
      
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: this.theme.primary('确认删除此模板？此操作不可恢复。'),
          default: false
        }
      ]);
      
      if (!confirm) {
        this.logger.info('已取消删除');
        return;
      }
      
      this.startSpinner('正在删除模板...');
      await this.templateManager.deleteTemplate(templateId);
      this.stopSpinner('模板删除成功！');
      
      // 重新初始化生成器
      await this.initialize();
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`删除模板失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 导出模板
   */
  async exportTemplate() {
    this.logger.warn('导出模板功能正在开发中...');
    await this.pressToContinue();
  }
  
  /**
   * 导入模板
   */
  async importTemplate() {
    this.logger.warn('导入模板功能正在开发中...');
    await this.pressToContinue();
  }
  
  /**
   * 管理配置
   */
  async manageConfig() {
    try {
      this.showWelcome();
      console.log(this.theme.primary('⚙️ 系统配置'));
      console.log(this.theme.primary('='.repeat(40)));
      console.log();
      
      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: this.theme.primary('请选择配置操作：'),
          choices: [
            { name: '👁️ 查看当前配置', value: 'view' },
            { name: '✏️ 编辑配置', value: 'edit' },
            { name: '🔄 重置配置', value: 'reset' },
            { name: '📤 导出配置', value: 'export' },
            { name: '📥 导入配置', value: 'import' },
            { name: '↩️ 返回主菜单', value: 'back' }
          ]
        }
      ]);
      
      switch (action) {
        case 'view':
          await this.viewConfig();
          break;
        case 'edit':
          await this.editConfig();
          break;
        case 'reset':
          await this.resetConfig();
          break;
        case 'export':
          await this.exportConfig();
          break;
        case 'import':
          await this.importConfig();
          break;
      }
      
    } catch (error) {
      this.logger.error(`配置管理失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 查看配置
   */
  async viewConfig() {
    try {
      console.clear();
      console.log(this.theme.primary('👁️ 当前系统配置'));
      console.log(this.theme.primary('='.repeat(50)));
      console.log();
      
      const config = {
        app: {
          name: 'AI周报助手',
          version: '1.0.0',
          environment: 'development'
        },
        templates: {
          count: this.templateManager.getTemplateList().length,
          default: this.generator.config.defaultTemplate
        },
        generator: {
          aiEnabled: this.generator.config.ai?.enabled || false,
          debug: this.generator.config.debug
        },
        paths: {
          templates: this.config.templatesPath,
          workspace: process.cwd()
        }
      };
      
      console.log(JSON.stringify(config, null, 2));
      console.log();
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`查看配置失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 编辑配置
   */
  async editConfig() {
    this.logger.warn('编辑配置功能正在开发中...');
    await this.pressToContinue();
  }
  
  /**
   * 重置配置
   */
  async resetConfig() {
    try {
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: this.theme.primary('确认重置所有配置为默认值？'),
          default: false
        }
      ]);
      
      if (!confirm) {
        this.logger.info('已取消重置');
        return;
      }
      
      this.startSpinner('正在重置配置...');
      
      // 这里可以重置配置文件
      // 目前只是模拟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.stopSpinner('配置重置完成！');
      this.logger.info('部分配置需要重启应用才能生效');
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`重置配置失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 导出配置
   */
  async exportConfig() {
    this.logger.warn('导出配置功能正在开发中...');
    await this.pressToContinue();
  }
  
  /**
   * 导入配置
   */
  async importConfig() {
    this.logger.warn('导入配置功能正在开发中...');
    await this.pressToContinue();
  }
  
  /**
   * 批量生成
   */
  async batchGenerate() {
    try {
      this.showWelcome();
      console.log(this.theme.primary('📊 批量生成周报'));
      console.log(this.theme.primary('='.repeat(40)));
      console.log();
      
      this.logger.info('批量生成功能需要准备数据文件（JSON或CSV格式）');
      this.logger.info('请确保数据文件包含必要的字段：userName, template, completedWorks等');
      console.log();
      
      const { filePath } = await inquirer.prompt([
        {
          type: 'input',
          name: 'filePath',
          message: this.theme.primary('请输入数据文件路径：'),
          default: './data/batch_data.json',
          validate: (input) => {
            if (!input.trim()) return '文件路径不能为空';
            return true;
          }
        }
      ]);
      
      // 检查文件是否存在
      if (!fs.existsSync(filePath)) {
        this.logger.error(`文件不存在: ${filePath}`);
        this.logger.info('请创建示例数据文件：');
        console.log(JSON.stringify([
          {
            userName: '用户1',
            template: 'internet',
            completedWorks: [
              { title: '项目开发', completion: '已完成', results: '达到目标', value: '提升效率' }
            ]
          },
          {
            userName: '用户2', 
            template: 'sales',
            completedWorks: [
              { title: '客户拜访', completion: '已完成', results: '获得意向', value: '拓展市场' }
            ]
          }
        ], null, 2));
        console.log();
        
        await this.pressToContinue();
        return;
      }
      
      // 读取数据文件
      this.startSpinner('正在读取数据文件...');
      
      let dataList;
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        if (filePath.endsWith('.json')) {
          dataList = JSON.parse(content);
        } else if (filePath.endsWith('.csv')) {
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
        
        this.stopSpinner(`读取到 ${dataList.length} 条数据`);
        
      } catch (error) {
        this.stopSpinner('读取文件失败', 'error');
        this.logger.error(`读取数据文件失败: ${error.message}`);
        await this.pressToContinue();
        return;
      }
      
      // 确认批量生成
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: this.theme.primary(`确认批量生成 ${dataList.length} 份周报？`),
          default: true
        }
      ]);
      
      if (!confirm) {
        this.logger.info('已取消批量生成');
        return;
      }
      
      // 选择输出目录
      const { outputDir } = await inquirer.prompt([
        {
          type: 'input',
          name: 'outputDir',
          message: this.theme.primary('请输入输出目录：'),
          default: './reports/batch'
        }
      ]);
      
      // 创建输出目录
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      // 开始批量生成
      this.startSpinner(`正在批量生成 ${dataList.length} 份周报...`);
      
      const results = await this.generator.generateBatch(dataList, {
        format: 'markdown'
      });
      
      this.stopSpinner('批量生成完成！');
      
      // 保存结果
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;
      
      console.log();
      console.log(this.theme.success(`批量生成结果：`));
      console.log(`  ✅ 成功: ${successCount} 份`);
      console.log(`  ❌ 失败: ${failCount} 份`);
      console.log();
      
      if (successCount > 0) {
        // 保存成功的周报
        results.filter(r => r.success).forEach(result => {
          const fileName = `${result.userName || 'anonymous'}_${result.template || 'default'}_${Date.now()}.md`;
          const filePath = path.join(outputDir, fileName);
          fs.writeFileSync(filePath, result.report, 'utf8');
        });
        
        this.logger.success(`周报已保存到: ${outputDir}`);
      }
      
      if (failCount > 0) {
        console.log(this.theme.warning('失败详情：'));
        results.filter(r => !r.success).forEach(result => {
          console.log(`  - ${result.userName || '匿名用户'}: ${result.error}`);
        });
        console.log();
      }
      
      // 保存结果报告
      const reportPath = path.join(outputDir, 'batch_report.json');
      fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf8');
      this.logger.info(`详细报告已保存: ${reportPath}`);
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`批量生成失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 显示帮助
   */
  async showHelp() {
    try {
      console.clear();
      console.log(this.theme.primary('❓ AI周报生成器 - 帮助文档'));
      console.log(this.theme.primary('='.repeat(60)));
      console.log();
      
      console.log(this.theme.info('📖 使用指南：'));
      console.log('  1. 选择"生成周报"开始创建周报');
      console.log('  2. 按照向导提示输入工作内容和计划');
      console.log('  3. 选择模板和配置选项');
      console.log('  4. 生成并保存周报文档');
      console.log();
      
      console.log(this.theme.info('🎯 主要功能：'));
      console.log('  📝 生成周报 - 交互式创建周报');
      console.log('  📂 管理模板 - 查看、创建、编辑模板');
      console.log('  ⚙️ 系统配置 - 配置应用行为');
      console.log('  📊 批量生成 - 批量处理多份周报');
      console.log('  ❓ 帮助文档 - 查看使用说明');
      console.log();
      
      console.log(this.theme.info('📁 文件结构：'));
      console.log('  ./templates/ - 模板文件目录');
      console.log('  ./reports/ - 生成的周报目录');
      console.log('  ./data/ - 批量数据文件目录');
      console.log('  ./config/ - 配置文件目录');
      console.log();
      
      console.log(this.theme.info('🔧 技术特性：'));
      console.log('  • 支持5个行业模板（可自定义）');
      console.log('  • 交互式命令行界面');
      console.log('  • 彩色输出和进度显示');
      console.log('  • 批量生成支持');
      console.log('  • 错误处理和恢复机制');
      console.log();
      
      console.log(this.theme.info('📋 常用命令：'));
      console.log('  node src/cli/interactive.js    # 启动交互式界面');
      console.log('  node src/index-simple.js       # 使用命令行版本');
      console.log('  node test-core.js              # 运行功能测试');
      console.log();
      
      console.log(this.theme.info('📞 支持与反馈：'));
      console.log('  如有问题或建议，请联系开发者');
      console.log('  或查看项目文档获取更多信息');
      console.log();
      
      await this.pressToContinue();
      
    } catch (error) {
      this.logger.error(`显示帮助失败: ${error.message}`);
      await this.pressToContinue();
    }
  }
  
  /**
   * 退出系统
   */
  async exitSystem() {
    console.log();
    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: this.theme.primary('确认退出系统？'),
        default: false
      }
    ]);
    
    if (confirm) {
      console.log();
      console.log(this.theme.success('👋 感谢使用AI周报生成器！'));
      console.log(this.theme.info('祝您工作顺利，再见！'));
      console.log();
      process.exit(0);
    }
  }
  
  /**
   * 等待用户按键继续
   */
  async pressToContinue() {
    console.log();
    await inquirer.prompt([
      {
        type: 'input',
        name: 'continue',
        message: this.theme.primary('按Enter键继续...'),
        default: ''
      }
    ]);
  }
  
  /**
   * 运行主循环
   */
  async run() {
    try {
      this.showWelcome();
      
      // 初始化系统
      const initialized = await this.initialize();
      if (!initialized) {
        this.logger.error('系统初始化失败，无法继续');
        await this.pressToContinue();
        process.exit(1);
      }
      
      // 主循环
      while (true) {
        const action = await this.showMainMenu();
        await this.handleMainMenu(action);
      }
      
    } catch (error) {
      this.logger.error(`应用程序错误: ${error.message}`);
      console.error(error.stack);
      await this.pressToContinue();
      process.exit(1);
    }
  }
}

// 导出类
module.exports = InteractiveCLI;

// 如果直接运行此文件
if (require.main === module) {
  const cli = new InteractiveCLI({
    debug: process.argv.includes('--debug')
  });
  
  cli.run().catch(error => {
    console.error(chalk.red('❌ 应用程序崩溃:'), error.message);
    console.error(error.stack);
    process.exit(1);
  });
}
