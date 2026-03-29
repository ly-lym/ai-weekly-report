/**
 * 日志工具
 * 提供彩色输出和文件日志功能
 */

const fs = require('fs');
const path = require('path');
const util = require('util');

class Logger {
  constructor(config = {}) {
    this.config = {
      level: config.level || 'info',
      console: config.console !== false,
      file: config.file || null,
      colors: config.colors !== false,
      timestamp: config.timestamp !== false,
      ...config
    };
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
    
    this.colors = {
      reset: '\x1b[0m',
      error: '\x1b[31m',
      warn: '\x1b[33m',
      info: '\x1b[34m',
      debug: '\x1b[36m',
      success: '\x1b[32m',
      timestamp: '\x1b[90m'
    };
    
    this.icons = {
      error: '❌',
      warn: '⚠️',
      info: 'ℹ️',
      debug: '🔍',
      success: '✅'
    };
    
    this.logStream = null;
    this.initialize();
  }
  
  /**
   * 初始化日志系统
   */
  initialize() {
    // 初始化文件日志
    if (this.config.file) {
      this.setupFileLogging();
    }
    
    this.info('日志系统初始化完成');
    this.debug(`日志级别: ${this.config.level}`);
    this.debug(`控制台输出: ${this.config.console ? '启用' : '禁用'}`);
    this.debug(`文件日志: ${this.config.file || '禁用'}`);
  }
  
  /**
   * 设置文件日志
   */
  setupFileLogging() {
    try {
      const logFile = path.resolve(this.config.file);
      const logDir = path.dirname(logFile);
      
      // 确保日志目录存在
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      
      // 创建日志文件流
      this.logStream = fs.createWriteStream(logFile, { flags: 'a' });
      
      this.debug(`文件日志已启用: ${logFile}`);
    } catch (error) {
      console.error('设置文件日志失败:', error.message);
    }
  }
  
  /**
   * 检查日志级别
   */
  shouldLog(level) {
    const currentLevel = this.levels[this.config.level] || 2;
    const messageLevel = this.levels[level] || 2;
    return messageLevel <= currentLevel;
  }
  
  /**
   * 格式化消息
   */
  formatMessage(level, message, data) {
    const parts = [];
    
    // 时间戳
    if (this.config.timestamp) {
      const timestamp = new Date().toISOString();
      if (this.config.colors) {
        parts.push(`${this.colors.timestamp}[${timestamp}]${this.colors.reset}`);
      } else {
        parts.push(`[${timestamp}]`);
      }
    }
    
    // 图标和级别
    if (this.config.colors) {
      parts.push(`${this.colors[level]}${this.icons[level]} ${level.toUpperCase()}${this.colors.reset}`);
    } else {
      parts.push(`${this.icons[level]} ${level.toUpperCase()}`);
    }
    
    // 消息
    parts.push(message);
    
    // 数据
    if (data !== undefined) {
      if (typeof data === 'object') {
        parts.push(util.inspect(data, { colors: this.config.colors, depth: 3 }));
      } else {
        parts.push(String(data));
      }
    }
    
    return parts.join(' ');
  }
  
  /**
   * 写入文件日志
   */
  writeToFile(level, message, data) {
    if (!this.logStream) return;
    
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: level,
      message: message,
      data: data
    };
    
    this.logStream.write(JSON.stringify(logEntry) + '\n');
  }
  
  /**
   * 记录错误
   */
  error(message, error = null) {
    if (!this.shouldLog('error')) return;
    
    const formatted = this.formatMessage('error', message, error);
    
    if (this.config.console) {
      console.error(formatted);
    }
    
    this.writeToFile('error', message, error);
  }
  
  /**
   * 记录警告
   */
  warn(message, data = null) {
    if (!this.shouldLog('warn')) return;
    
    const formatted = this.formatMessage('warn', message, data);
    
    if (this.config.console) {
      console.warn(formatted);
    }
    
    this.writeToFile('warn', message, data);
  }
  
  /**
   * 记录信息
   */
  info(message, data = null) {
    if (!this.shouldLog('info')) return;
    
    const formatted = this.formatMessage('info', message, data);
    
    if (this.config.console) {
      console.log(formatted);
    }
    
    this.writeToFile('info', message, data);
  }
  
  /**
   * 记录调试信息
   */
  debug(message, data = null) {
    if (!this.shouldLog('debug')) return;
    
    const formatted = this.formatMessage('debug', message, data);
    
    if (this.config.console) {
      console.log(formatted);
    }
    
    this.writeToFile('debug', message, data);
  }
  
  /**
   * 记录成功信息
   */
  success(message, data = null) {
    const formatted = this.formatMessage('success', message, data);
    
    if (this.config.console) {
      console.log(formatted);
    }
    
    this.writeToFile('info', message, data); // 成功日志按info级别存储
  }
  
  /**
   * 开始计时
   */
  startTimer(label) {
    const startTime = process.hrtime();
    
    return {
      label: label,
      startTime: startTime,
      stop: () => {
        const elapsed = process.hrtime(startTime);
        const elapsedMs = elapsed[0] * 1000 + elapsed[1] / 1000000;
        this.debug(`${label} 耗时: ${elapsedMs.toFixed(2)}ms`);
        return elapsedMs;
      }
    };
  }
  
  /**
   * 记录性能指标
   */
  metric(name, value, unit = '') {
    const message = `[METRIC] ${name}: ${value}${unit}`;
    this.info(message);
    this.writeToFile('info', message);
  }
  
  /**
   * 创建子日志器
   */
  createChild(prefix, config = {}) {
    const childConfig = {
      ...this.config,
      ...config
    };
    
    const childLogger = new Logger(childConfig);
    
    // 包装方法以添加前缀
    ['error', 'warn', 'info', 'debug', 'success'].forEach(level => {
      const originalMethod = childLogger[level];
      childLogger[level] = (message, data) => {
        const prefixedMessage = `[${prefix}] ${message}`;
        return originalMethod.call(childLogger, prefixedMessage, data);
      };
    });
    
    return childLogger;
  }
  
  /**
   * 设置日志级别
   */
  setLevel(level) {
    if (this.levels[level] !== undefined) {
      this.config.level = level;
      this.info(`日志级别已设置为: ${level}`);
    } else {
      this.warn(`无效的日志级别: ${level}，可用级别: ${Object.keys(this.levels).join(', ')}`);
    }
  }
  
  /**
   * 获取当前配置
   */
  getConfig() {
    return { ...this.config };
  }
  
  /**
   * 关闭日志系统
   */
  close() {
    if (this.logStream) {
      this.logStream.end();
      this.info('文件日志已关闭');
    }
  }
  
  /**
   * 生成日志报告
   */
  generateReport() {
    return {
      config: this.getConfig(),
      levels: this.levels,
      file: this.config.file,
      console: this.config.console,
      timestamp: new Date().toISOString()
    };
  }
}

// 创建默认日志实例
const defaultLogger = new Logger({
  level: process.env.LOG_LEVEL || 'info',
  console: true,
  colors: true,
  timestamp: true
});

module.exports = {
  Logger,
  defaultLogger,
  
  // 快捷方法
  error: (message, error) => defaultLogger.error(message, error),
  warn: (message, data) => defaultLogger.warn(message, data),
  info: (message, data) => defaultLogger.info(message, data),
  debug: (message, data) => defaultLogger.debug(message, data),
  success: (message, data) => defaultLogger.success(message, data),
  
  // 工具方法
  startTimer: (label) => defaultLogger.startTimer(label),
  metric: (name, value, unit) => defaultLogger.metric(name, value, unit),
  createChild: (prefix, config) => defaultLogger.createChild(prefix, config)
};