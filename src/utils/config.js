/**
 * 配置管理器
 * 支持多环境配置和热重载
 */

const fs = require('fs');
const path = require('path');
const yaml = require('yaml');
const dotenv = require('dotenv');

class ConfigManager {
  constructor(options = {}) {
    this.options = {
      configDir: options.configDir || './config',
      envFile: options.envFile || '.env',
      defaultConfig: options.defaultConfig || 'default.yaml',
      environment: options.environment || process.env.NODE_ENV || 'development',
      watchForChanges: options.watchForChanges !== false,
      ...options
    };
    
    this.config = {};
    this.configCache = new Map();
    this.watchers = new Map();
    
    this.initialize();
  }
  
  /**
   * 初始化配置管理器
   */
  initialize() {
    try {
      // 加载环境变量
      this.loadEnvironmentVariables();
      
      // 加载默认配置
      this.loadDefaultConfig();
      
      // 加载环境特定配置
      this.loadEnvironmentConfig();
      
      // 加载用户配置
      this.loadUserConfig();
      
      // 合并所有配置
      this.mergeConfigs();
      
      // 验证配置
      this.validateConfig();
      
      // 设置文件监视
      if (this.options.watchForChanges) {
        this.setupConfigWatchers();
      }
      
      console.log(`✅ 配置加载完成 (环境: ${this.options.environment})`);
    } catch (error) {
      console.error('❌ 配置初始化失败:', error.message);
      throw error;
    }
  }
  
  /**
   * 加载环境变量
   */
  loadEnvironmentVariables() {
    const envPath = path.resolve(this.options.envFile);
    
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
      console.log(`📄 加载环境变量: ${envPath}`);
    } else {
      console.warn(`⚠️  环境变量文件不存在: ${envPath}`);
    }
    
    // 将环境变量添加到配置中
    this.envConfig = {
      app: {
        environment: this.options.environment,
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT
      },
      ai: {
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.AI_MODEL,
        temperature: process.env.AI_TEMPERATURE
      },
      database: {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        name: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
      }
    };
  }
  
  /**
   * 加载默认配置
   */
  loadDefaultConfig() {
    const defaultConfigPath = path.resolve(this.options.configDir, this.options.defaultConfig);
    
    if (fs.existsSync(defaultConfigPath)) {
      this.defaultConfig = this.loadYamlConfig(defaultConfigPath);
      console.log(`📄 加载默认配置: ${defaultConfigPath}`);
    } else {
      console.warn(`⚠️  默认配置文件不存在: ${defaultConfigPath}`);
      this.defaultConfig = {};
    }
  }
  
  /**
   * 加载环境特定配置
   */
  loadEnvironmentConfig() {
    const envConfigFile = `${this.options.environment}.yaml`;
    const envConfigPath = path.resolve(this.options.configDir, envConfigFile);
    
    if (fs.existsSync(envConfigPath)) {
      this.environmentConfig = this.loadYamlConfig(envConfigPath);
      console.log(`📄 加载环境配置: ${envConfigPath}`);
    } else {
      console.log(`ℹ️  环境特定配置文件不存在: ${envConfigPath}`);
      this.environmentConfig = {};
    }
  }
  
  /**
   * 加载用户配置
   */
  loadUserConfig() {
    const userConfigFile = 'user.yaml';
    const userConfigPath = path.resolve(this.options.configDir, userConfigFile);
    
    if (fs.existsSync(userConfigPath)) {
      this.userConfig = this.loadYamlConfig(userConfigPath);
      console.log(`📄 加载用户配置: ${userConfigPath}`);
    } else {
      this.userConfig = {};
    }
  }
  
  /**
   * 加载YAML配置文件
   */
  loadYamlConfig(filePath) {
    try {
      // 检查缓存
      const fileStat = fs.statSync(filePath);
      const cacheKey = `${filePath}:${fileStat.mtimeMs}`;
      
      if (this.configCache.has(cacheKey)) {
        return this.configCache.get(cacheKey);
      }
      
      // 读取和解析文件
      const fileContent = fs.readFileSync(filePath, 'utf8');
      const config = yaml.parse(fileContent);
      
      // 缓存结果
      this.configCache.set(cacheKey, config);
      
      return config;
    } catch (error) {
      console.error(`❌ 加载配置文件失败 ${filePath}:`, error.message);
      throw error;
    }
  }
  
  /**
   * 合并所有配置
   */
  mergeConfigs() {
    // 深度合并函数
    const deepMerge = (target, source) => {
      for (const key in source) {
        if (source[key] instanceof Object && key in target && target[key] instanceof Object) {
          deepMerge(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
      return target;
    };
    
    // 按优先级合并：默认配置 < 环境配置 < 用户配置 < 环境变量
    let mergedConfig = {};
    
    if (this.defaultConfig) {
      mergedConfig = deepMerge(mergedConfig, this.defaultConfig);
    }
    
    if (this.environmentConfig) {
      mergedConfig = deepMerge(mergedConfig, this.environmentConfig);
    }
    
    if (this.userConfig) {
      mergedConfig = deepMerge(mergedConfig, this.userConfig);
    }
    
    if (this.envConfig) {
      mergedConfig = deepMerge(mergedConfig, this.envConfig);
    }
    
    this.config = mergedConfig;
  }
  
  /**
   * 验证配置
   */
  validateConfig() {
    const requiredSections = ['app', 'templates', 'output'];
    
    requiredSections.forEach(section => {
      if (!this.config[section]) {
        console.warn(`⚠️  配置缺少必要部分: ${section}`);
      }
    });
    
    // 验证app配置
    if (this.config.app) {
      if (!this.config.app.name) {
        this.config.app.name = 'AI周报助手';
      }
      
      if (!this.config.app.version) {
        this.config.app.version = '1.0.0';
      }
      
      if (!this.config.app.environment) {
        this.config.app.environment = this.options.environment;
      }
    }
    
    // 验证模板配置
    if (this.config.templates) {
      if (!this.config.templates.default) {
        this.config.templates.default = 'internet';
      }
      
      if (!this.config.templates.available) {
        this.config.templates.available = ['internet', 'sales', 'education', 'administration', 'technical'];
      }
    }
    
    // 验证输出配置
    if (this.config.output) {
      if (!this.config.output.format) {
        this.config.output.format = 'markdown';
      }
      
      if (!this.config.output.save_path) {
        this.config.output.save_path = './reports';
      }
    }
  }
  
  /**
   * 获取配置值
   */
  get(key, defaultValue = null) {
    const keys = key.split('.');
    let value = this.config;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return defaultValue;
      }
    }
    
    return value !== undefined ? value : defaultValue;
  }
  
  /**
   * 设置配置值
   */
  set(key, value) {
    const keys = key.split('.');
    let config = this.config;
    
    // 导航到最后一个键的父对象
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!(k in config) || typeof config[k] !== 'object') {
        config[k] = {};
      }
      config = config[k];
    }
    
    // 设置值
    const lastKey = keys[keys.length - 1];
    config[lastKey] = value;
    
    // 保存到用户配置
    this.saveUserConfig();
    
    return true;
  }
  
  /**
   * 保存用户配置
   */
  saveUserConfig() {
    const userConfigPath = path.resolve(this.options.configDir, 'user.yaml');
    
    try {
      const yamlContent = yaml.stringify(this.userConfig);
      fs.writeFileSync(userConfigPath, yamlContent, 'utf8');
      console.log(`💾 用户配置已保存: ${userConfigPath}`);
    } catch (error) {
      console.error('❌ 保存用户配置失败:', error.message);
    }
  }
  
  /**
   * 重新加载配置
   */
  reload() {
    console.log('🔄 重新加载配置...');
    
    // 清除缓存
    this.configCache.clear();
    
    // 重新加载所有配置
    this.loadDefaultConfig();
    this.loadEnvironmentConfig();
    this.loadUserConfig();
    this.mergeConfigs();
    this.validateConfig();
    
    console.log('✅ 配置重新加载完成');
    
    return this.config;
  }
  
  /**
   * 设置配置监视
   */
  setupConfigWatchers() {
    const configDir = path.resolve(this.options.configDir);
    
    try {
      // 监视配置文件变化
      const watcher = fs.watch(configDir, (eventType, filename) => {
        if (filename && (filename.endsWith('.yaml') || filename.endsWith('.yml'))) {
          console.log(`🔄 检测到配置文件变化: ${filename}`);
          
          // 延迟重新加载以避免文件锁定
          setTimeout(() => {
            this.reload();
          }, 500);
        }
      });
      
      this.watchers.set(configDir, watcher);
      console.log('👀 配置文件监视已启用');
    } catch (error) {
      console.error('❌ 设置配置监视失败:', error.message);
    }
  }
  
  /**
   * 导出配置
   */
  export(format = 'yaml') {
    if (format === 'yaml') {
      return yaml.stringify(this.config);
    } else if (format === 'json') {
      return JSON.stringify(this.config, null, 2);
    }
    
    throw new Error(`不支持的导出格式: ${format}`);
  }
  
  /**
   * 获取配置摘要
   */
  getSummary() {
    return {
      environment: this.options.environment,
      configFiles: {
        default: this.options.defaultConfig,
        environment: `${this.options.environment}.yaml`,
        user: 'user.yaml'
      },
      app: this.config.app ? {
        name: this.config.app.name,
        version: this.config.app.version,
        environment: this.config.app.environment
      } : null,
      templates: this.config.templates ? {
        default: this.config.templates.default,
        available: this.config.templates.available?.length || 0
      } : null,
      configSize: JSON.stringify(this.config).length
    };
  }
  
  /**
   * 关闭配置管理器
   */
  close() {
    // 关闭所有文件监视器
    this.watchers.forEach(watcher => {
      watcher.close();
    });
    
    this.watchers.clear();
    console.log('🔚 配置管理器已关闭');
  }
}

// 创建默认配置管理器实例
const defaultConfigManager = new ConfigManager();

module.exports = {
  ConfigManager,
  defaultConfigManager,
  
  // 快捷方法
  get: (key, defaultValue) => defaultConfigManager.get(key, defaultValue),
  set: (key, value) => defaultConfigManager.set(key, value),
  reload: () => defaultConfigManager.reload(),
  export: (format) => defaultConfigManager.export(format),
  getSummary: () => defaultConfigManager.getSummary()
};