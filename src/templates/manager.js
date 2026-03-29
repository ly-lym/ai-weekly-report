/**
 * 模板管理器
 * 负责模板的加载、缓存、验证和管理
 */

const fs = require('fs');
const path = require('path');
const yaml = require('yaml');

class TemplateManager {
  /**
   * 构造函数
   * @param {Object} config - 管理器配置
   * @param {string} config.templatesPath - 模板文件路径
   * @param {boolean} config.enableCache - 是否启用缓存
   */
  constructor(config = {}) {
    this.config = {
      templatesPath: config.templatesPath || './templates',
      enableCache: config.enableCache !== false,
      ...config
    };
    
    this.templates = {};
    this.cache = {};
    this.cacheTimestamp = {};
    
    this.logger = {
      info: (msg) => console.log(`[TemplateManager] ${msg}`),
      error: (msg) => console.error(`[TemplateManager] ${msg}`),
      debug: (msg) => this.config.debug && console.log(`[TemplateManager] ${msg}`)
    };
    
    // 确保模板目录存在
    this.ensureTemplatesDirectory();
  }
  
  /**
   * 确保模板目录存在
   */
  ensureTemplatesDirectory() {
    const templatesDir = path.resolve(this.config.templatesPath);
    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
      this.logger.info(`创建模板目录: ${templatesDir}`);
      
      // 创建示例模板
      this.createExampleTemplates();
    }
  }
  
  /**
   * 创建示例模板
   */
  createExampleTemplates() {
    const exampleTemplates = {
      'internet.yaml': {
        name: '互联网行业模板',
        description: '适用于互联网公司的工作周报模板',
        sections: [
          '本周核心工作成果',
          '关键数据指标',
          '技术方案进展',
          '团队协作情况',
          '下周重点规划',
          '风险与挑战'
        ],
        keywords: ['OKR', 'KPI', '迭代', '用户增长', '转化率', '技术债务'],
        format: 'markdown',
        metadata: {
          created: new Date().toISOString(),
          version: '1.0.0',
          author: '系统'
        }
      },
      'sales.yaml': {
        name: '销售行业模板',
        description: '适用于销售岗位的工作周报模板',
        sections: [
          '本周业绩完成情况',
          '客户拜访与跟进',
          '市场动态分析',
          '竞品情况',
          '下周销售目标',
          '需要的资源支持'
        ],
        keywords: ['销售额', '客户数', '转化率', '客单价', '回款率', '市场占有率'],
        format: 'markdown'
      }
    };
    
    Object.entries(exampleTemplates).forEach(([filename, template]) => {
      const filePath = path.join(this.config.templatesPath, filename);
      const yamlContent = yaml.stringify(template);
      fs.writeFileSync(filePath, yamlContent, 'utf8');
      this.logger.info(`创建示例模板: ${filename}`);
    });
  }
  
  /**
   * 加载所有模板
   * @returns {Promise<Object>} 模板集合
   */
  async loadAllTemplates() {
    try {
      this.logger.info('加载所有模板...');
      
      const templatesDir = path.resolve(this.config.templatesPath);
      const files = fs.readdirSync(templatesDir);
      
      const templateFiles = files.filter(file => 
        file.endsWith('.yaml') || file.endsWith('.yml') || file.endsWith('.json')
      );
      
      this.logger.info(`找到 ${templateFiles.length} 个模板文件`);
      
      for (const file of templateFiles) {
        await this.loadTemplate(file);
      }
      
      this.logger.info(`成功加载 ${Object.keys(this.templates).length} 个模板`);
      return this.templates;
      
    } catch (error) {
      this.logger.error(`加载模板失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 加载单个模板
   * @param {string} filename - 模板文件名
   * @returns {Promise<Object>} 模板对象
   */
  async loadTemplate(filename) {
    try {
      const filePath = path.join(this.config.templatesPath, filename);
      
      // 检查缓存
      if (this.config.enableCache && this.isCacheValid(filePath)) {
        const templateName = path.basename(filename, path.extname(filename));
        this.logger.debug(`从缓存加载模板: ${templateName}`);
        return this.cache[templateName];
      }
      
      this.logger.debug(`加载模板文件: ${filename}`);
      
      // 读取文件内容
      const content = fs.readFileSync(filePath, 'utf8');
      let template;
      
      // 根据文件扩展名解析
      if (filename.endsWith('.json')) {
        template = JSON.parse(content);
      } else {
        template = yaml.parse(content);
      }
      
      // 验证模板
      this.validateTemplate(template);
      
      // 提取模板名称（去掉扩展名）
      const templateName = path.basename(filename, path.extname(filename));
      
      // 添加元数据
      template.metadata = {
        ...template.metadata,
        filename: filename,
        loadedAt: new Date().toISOString(),
        filePath: filePath
      };
      
      // 存储到内存
      this.templates[templateName] = template;
      
      // 更新缓存
      if (this.config.enableCache) {
        this.cache[templateName] = template;
        this.cacheTimestamp[filePath] = fs.statSync(filePath).mtimeMs;
      }
      
      this.logger.info(`加载模板: ${templateName} (${template.name})`);
      return template;
      
    } catch (error) {
      this.logger.error(`加载模板 ${filename} 失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 检查缓存是否有效
   * @param {string} filePath - 文件路径
   * @returns {boolean} 缓存是否有效
   */
  isCacheValid(filePath) {
    if (!this.cacheTimestamp[filePath]) {
      return false;
    }
    
    try {
      const fileStats = fs.statSync(filePath);
      return fileStats.mtimeMs <= this.cacheTimestamp[filePath];
    } catch (error) {
      return false;
    }
  }
  
  /**
   * 验证模板结构
   * @param {Object} template - 模板对象
   */
  validateTemplate(template) {
    const requiredFields = ['name', 'sections'];
    const missingFields = requiredFields.filter(field => !template[field]);
    
    if (missingFields.length > 0) {
      throw new Error(`模板缺少必要字段: ${missingFields.join(', ')}`);
    }
    
    if (!Array.isArray(template.sections)) {
      throw new Error('sections必须是数组');
    }
    
    if (template.sections.length === 0) {
      throw new Error('sections不能为空数组');
    }
    
    if (template.keywords && !Array.isArray(template.keywords)) {
      throw new Error('keywords必须是数组');
    }
    
    // 验证格式
    const validFormats = ['markdown', 'html', 'docx', 'pdf'];
    if (template.format && !validFormats.includes(template.format)) {
      throw new Error(`无效的格式: ${template.format}，有效格式: ${validFormats.join(', ')}`);
    }
    
    this.logger.debug('模板验证通过');
  }
  
  /**
   * 获取模板
   * @param {string} name - 模板名称
   * @returns {Object} 模板对象
   */
  getTemplate(name) {
    const template = this.templates[name];
    if (!template) {
      throw new Error(`模板未找到: ${name}`);
    }
    return template;
  }
  
  /**
   * 获取所有模板
   * @returns {Object} 模板集合
   */
  getAllTemplates() {
    return { ...this.templates };
  }
  
  /**
   * 获取模板列表（简化信息）
   * @returns {Array} 模板列表
   */
  getTemplateList() {
    return Object.entries(this.templates).map(([key, template]) => ({
      id: key,
      name: template.name,
      description: template.description || '无描述',
      sections: template.sections.length,
      keywords: template.keywords ? template.keywords.length : 0,
      format: template.format || 'markdown',
      metadata: template.metadata
    }));
  }
  
  /**
   * 搜索模板
   * @param {string} query - 搜索关键词
   * @returns {Array} 匹配的模板列表
   */
  searchTemplates(query) {
    if (!query) {
      return this.getTemplateList();
    }
    
    const searchTerm = query.toLowerCase();
    return this.getTemplateList().filter(template => {
      return (
        template.name.toLowerCase().includes(searchTerm) ||
        (template.description && template.description.toLowerCase().includes(searchTerm)) ||
        template.id.toLowerCase().includes(searchTerm)
      );
    });
  }
  
  /**
   * 创建新模板
   * @param {string} name - 模板名称
   * @param {Object} template - 模板配置
   * @returns {Promise<Object>} 创建的模板
   */
  async createTemplate(name, template) {
    try {
      this.logger.info(`创建新模板: ${name}`);
      
      // 验证模板名称
      if (!name || name.trim() === '') {
        throw new Error('模板名称不能为空');
      }
      
      if (this.templates[name]) {
        throw new Error(`模板已存在: ${name}`);
      }
      
      // 验证模板配置
      this.validateTemplate(template);
      
      // 添加元数据
      const now = new Date().toISOString();
      template.metadata = {
        ...template.metadata,
        created: now,
        updated: now,
        version: '1.0.0',
        author: '用户'
      };
      
      // 保存到文件
      const filename = `${name}.yaml`;
      const filePath = path.join(this.config.templatesPath, filename);
      const yamlContent = yaml.stringify(template);
      
      fs.writeFileSync(filePath, yamlContent, 'utf8');
      
      // 加载到内存
      await this.loadTemplate(filename);
      
      this.logger.info(`模板创建成功: ${name}`);
      return this.templates[name];
      
    } catch (error) {
      this.logger.error(`创建模板失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 更新模板
   * @param {string} name - 模板名称
   * @param {Object} updates - 更新内容
   * @returns {Promise<Object>} 更新后的模板
   */
  async updateTemplate(name, updates) {
    try {
      this.logger.info(`更新模板: ${name}`);
      
      const template = this.getTemplate(name);
      if (!template) {
        throw new Error(`模板未找到: ${name}`);
      }
      
      // 合并更新
      const updatedTemplate = {
        ...template,
        ...updates,
        metadata: {
          ...template.metadata,
          updated: new Date().toISOString(),
          version: this.incrementVersion(template.metadata?.version)
        }
      };
      
      // 验证更新后的模板
      this.validateTemplate(updatedTemplate);
      
      // 保存到文件
      const filename = template.metadata?.filename || `${name}.yaml`;
      const filePath = path.join(this.config.templatesPath, filename);
      const yamlContent = yaml.stringify(updatedTemplate);
      
      fs.writeFileSync(filePath, yamlContent, 'utf8');
      
      // 重新加载
      await this.loadTemplate(filename);
      
      this.logger.info(`模板更新成功: ${name}`);
      return this.templates[name];
      
    } catch (error) {
      this.logger.error(`更新模板失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 删除模板
   * @param {string} name - 模板名称
   * @returns {Promise<boolean>} 是否删除成功
   */
  async deleteTemplate(name) {
    try {
      this.logger.info(`删除模板: ${name}`);
      
      const template = this.getTemplate(name);
      if (!template) {
        throw new Error(`模板未找到: ${name}`);
      }
      
      // 删除文件
      const filename = template.metadata?.filename || `${name}.yaml`;
      const filePath = path.join(this.config.templatesPath, filename);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      // 从内存中删除
      delete this.templates[name];
      delete this.cache[name];
      
      this.logger.info(`模板删除成功: ${name}`);
      return true;
      
    } catch (error) {
      this.logger.error(`删除模板失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 递增版本号
   * @param {string} version - 当前版本号
   * @returns {string} 新版本号
   */
  incrementVersion(version = '1.0.0') {
    const parts = version.split('.');
    if (parts.length === 3) {
      const minor = parseInt(parts[2]) + 1;
      return `${parts[0]}.${parts[1]}.${minor}`;
    }
    return '1.0.1';
  }
  
  /**
   * 导出模板
   * @param {string} name - 模板名称
   * @param {string} format - 导出格式 (yaml, json)
   * @returns {string} 导出的模板内容
   */
  exportTemplate(name, format = 'yaml') {
    const template = this.getTemplate(name);
    
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(template, null, 2);
      case 'yaml':
      default:
        return yaml.stringify(template);
    }
  }
  
  /**
   * 导入模板
   * @param {string} content - 模板内容
   * @param {string} format - 内容格式 (yaml, json)
   * @param {string} name - 模板名称（可选）
   * @returns {Promise<Object>} 导入的模板
   */
  async importTemplate(content, format = 'yaml', name = null) {
    try {
      this.logger.info('导入模板...');
      
      let template;
      switch (format.toLowerCase()) {
        case 'json':
          template = JSON.parse(content);
          break;
        case 'yaml':
        default:
          template = yaml.parse(content);
      }
      
      // 验证模板
      this.validateTemplate(template);
      
      // 确定模板名称
      const templateName = name || template.name || `imported_${Date.now()}`;
      
      // 创建模板
      return await this.createTemplate(templateName, template);
      
    } catch (error) {
      this.logger.error(`导入模板失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 清除缓存
   */
  clearCache() {
    this.cache = {};
    this.cacheTimestamp = {};
    this.logger.info('模板缓存已清除');
  }
  
  /**
   * 重新加载所有模板
   * @returns {Promise<Object>} 重新加载后的模板集合
   */
  async reloadAllTemplates() {
    this.clearCache();
    this.templates = {};
    return await this.loadAllTemplates();
  }
}

module.exports = TemplateManager;