# Codex CLI 开发指南 - AI周报生成器

## 🚀 快速开始

### 1. 进入项目目录
```bash
cd C:\Users\曾文雯\.openclaw\workspace\ai-weekly-report
```

### 2. 初始化项目
```bash
# 创建package.json
codex "创建Node.js项目的package.json文件，项目名称为ai-weekly-report，版本1.0.0，包含express、inquirer、chalk、dayjs、yaml、exceljs、pdfkit依赖，以及jest、nodemon、eslint、prettier开发依赖"
```

### 3. 安装依赖
```bash
npm install
```

## 📋 开发任务清单

### 第一阶段：核心功能（1-2天）

#### 任务1：项目入口文件
```bash
codex "创建src/index.js作为项目入口文件，实现以下功能：
1. 命令行参数解析（使用commander.js风格）
2. 配置文件加载（支持yaml和json）
3. 应用启动和优雅关闭
4. 完整的错误处理和日志记录
5. 支持以下命令：
   - start: 启动应用
   - generate: 生成周报
   - config: 管理配置
   - template: 管理模板
要求代码结构清晰，有详细注释"
```

#### 任务2：周报生成器核心类
```bash
codex "创建src/core/generator.js文件，实现WeeklyReportGenerator类，包含以下功能：
1. 构造函数：接收配置参数
2. generate方法：根据输入数据生成周报
3. 模板系统：支持多个行业模板（互联网、销售、教育、行政、技术）
4. AI集成：调用AI接口优化内容
5. 格式转换：支持markdown、html、docx、pdf输出
6. 数据验证：验证输入数据的完整性
7. 错误处理：详细的错误信息和恢复机制
要求使用ES6类语法，模块化设计"
```

#### 任务3：模板管理器
```bash
codex "创建src/templates/manager.js文件，实现TemplateManager类，包含以下功能：
1. 模板加载：从文件系统加载YAML/JSON模板
2. 模板缓存：提高性能
3. 变量替换：支持动态变量插入
4. 自定义模板：允许用户创建自己的模板
5. 模板验证：验证模板结构的正确性
6. 模板搜索：按行业、标签搜索模板
要求支持热重载，模板变更自动更新"
```

### 第二阶段：用户界面（1-2天）

#### 任务4：命令行交互界面
```bash
codex "创建src/ui/cli.js文件，实现命令行交互界面，包含以下功能：
1. 使用inquirer.js实现交互式提问
2. 进度条显示：使用cli-progress
3. 彩色输出：使用chalk
4. 用户输入验证：确保数据有效性
5. 多步骤向导：引导用户完成周报生成
6. 实时预览：生成过程中预览结果
要求界面友好，支持键盘快捷键"
```

#### 任务5：配置管理器
```bash
codex "创建src/core/config.js文件，实现配置管理系统，包含以下功能：
1. 多环境配置：development、production、test
2. 配置合并：默认配置+环境配置+用户配置
3. 配置验证：验证配置项的有效性
4. 配置热更新：运行时更新配置
5. 敏感信息加密：API密钥等敏感信息加密存储
6. 配置导出导入：支持配置备份和恢复
要求支持.env文件和yaml配置文件"
```

### 第三阶段：工具集成（2-3天）

#### 任务6：日历集成模块
```bash
codex "创建src/integrations/calendar.js文件，实现日历集成，包含以下功能：
1. Google Calendar API集成
2. Outlook Calendar API集成
3. 事件提取：按时间范围提取日历事件
4. 事件分类：自动分类工作、会议、个人事件
5. 时间统计：统计各类事件的时间花费
6. 数据格式化：将事件数据格式化为周报输入
要求支持OAuth2认证，错误重试机制"
```

#### 任务7：任务管理集成
```bash
codex "创建src/integrations/taskManager.js文件，实现任务管理集成，包含以下功能：
1. Trello API集成
2. Asana API集成
3. Jira API集成
4. 任务状态同步：获取任务完成情况
5. 时间跟踪：统计任务耗时
6. 进度计算：计算任务完成进度
要求支持webhook，实时更新任务状态"
```

### 第四阶段：测试和文档（1-2天）

#### 任务8：单元测试
```bash
codex "创建tests/unit/generator.test.js文件，为WeeklyReportGenerator类编写Jest单元测试，包含以下测试：
1. 构造函数测试：验证配置加载
2. generate方法测试：测试正常情况和边界情况
3. 模板测试：测试各个行业模板
4. 错误处理测试：测试各种错误场景
5. 性能测试：测试生成速度
6. 集成测试：测试与其他模块的集成
要求测试覆盖率达到80%以上"
```

#### 任务9：API文档
```bash
codex "创建docs/api.md文件，编写完整的API文档，包含以下内容：
1. 项目概述：项目介绍和功能特性
2. 安装指南：详细安装步骤
3. 快速开始：5分钟上手教程
4. API参考：所有类和方法的详细说明
5. 配置说明：所有配置项的解释
6. 使用示例：常见使用场景的代码示例
7. 故障排除：常见问题和解决方案
8. 更新日志：版本更新记录
要求使用Markdown格式，包含代码示例"
```

## 🔧 Codex CLI 使用技巧

### 1. 分步骤开发
不要一次性要求生成整个项目，分步骤进行：
```bash
# 先生成基础结构
codex "创建src/core/generator.js的基础类结构"

# 再添加具体方法
codex "为WeeklyReportGenerator类添加generate方法"

# 最后完善细节
codex "为generate方法添加错误处理和日志记录"
```

### 2. 明确要求
在命令中明确技术要求：
```bash
# 不好的例子
codex "创建一个配置文件"

# 好的例子
codex "创建config/default.yaml配置文件，包含app、templates、output、ai、logging等配置节，使用YAML格式，有详细注释说明每个配置项的作用"
```

### 3. 代码审查和优化
Codex生成的代码需要人工审查：
1. 检查代码逻辑是否正确
2. 优化性能瓶颈
3. 添加必要的错误处理
4. 确保代码风格一致

### 4. 测试驱动开发
先写测试，再生成实现：
```bash
# 先写测试
codex "创建tests/unit/generator.test.js，测试WeeklyReportGenerator的基本功能"

# 再生成实现
codex "创建src/core/generator.js，实现通过上述测试的WeeklyReportGenerator类"
```

## 📁 项目结构说明

```
ai-weekly-report/
├── src/                    # 源代码
│   ├── core/              # 核心业务逻辑
│   │   ├── generator.js   # 周报生成器
│   │   ├── config.js      # 配置管理
│   │   └── validator.js   # 数据验证
│   ├── templates/         # 模板系统
│   │   ├── manager.js     # 模板管理
│   │   ├── internet.yaml  # 互联网模板
│   │   └── sales.yaml     # 销售模板
│   ├── ui/               # 用户界面
│   │   ├── cli.js        # 命令行界面
│   │   └── web/          # Web界面（可选）
│   ├── integrations/      # 第三方集成
│   │   ├── calendar.js    # 日历集成
│   │   └── taskManager.js # 任务管理集成
│   ├── utils/            # 工具函数
│   │   ├── logger.js     # 日志工具
│   │   └── formatter.js  # 格式转换
│   └── index.js          # 应用入口
├── tests/                 # 测试代码
│   ├── unit/             # 单元测试
│   └── integration/      # 集成测试
├── docs/                  # 文档
│   ├── api.md            # API文档
│   └── user-guide.md     # 用户指南
├── config/               # 配置文件
│   ├── default.yaml      # 默认配置
│   └── production.yaml   # 生产配置
├── scripts/              # 构建脚本
│   ├── build.js          # 构建脚本
│   └── deploy.js         # 部署脚本
├── dist/                 # 构建输出
├── logs/                 # 日志文件
└── package.json          # 项目配置
```

## 🚀 开发工作流

### 每日工作流程
1. **早上**：规划当天任务，使用Codex生成主要代码
2. **上午**：审查生成的代码，进行优化和调试
3. **下午**：编写测试，修复发现的问题
4. **晚上**：提交代码，更新文档，规划第二天任务

### 版本发布流程
1. **v0.1.0**：基础功能（命令行生成）
2. **v0.2.0**：模板系统（多行业模板）
3. **v0.3.0**：AI集成（内容优化）
4. **v0.4.0**：工具集成（日历、任务管理）
5. **v1.0.0**：正式发布（完整功能）

## 💡 实用命令示例

### 生成单个文件
```bash
codex "创建src/utils/logger.js，实现日志工具，支持不同日志级别（debug、info、warn、error）、文件输出、控制台输出、日志轮转"
```

### 生成多个相关文件
```bash
codex "创建模板系统，包含以下文件：
1. src/templates/manager.js - 模板管理器
2. src/templates/internet.yaml - 互联网行业模板
3. src/templates/sales.yaml - 销售行业模板
4. src/templates/education.yaml - 教育行业模板
要求模板管理器支持加载、缓存、验证模板，模板文件包含完整的字段定义"
```

### 重构现有代码
```bash
codex "重构src/core/generator.js，优化以下方面：
1. 将大型方法拆分为小函数
2. 提取常量到配置文件
3. 改进错误处理，提供更详细的错误信息
4. 添加性能监控代码
5. 保持向后兼容性"
```

## 🆘 遇到问题？

### 常见问题解决
1. **Codex生成代码不符合要求**
   - 重新描述需求，更具体明确
   - 分步骤生成，先框架后细节
   - 手动修改不满意部分

2. **生成的代码有错误**
   - 检查错误信息，定位问题
   - 让Codex修复错误：`codex "修复[文件名]中的[具体错误]"`
   - 手动调试和修复

3. **项目结构混乱**
   - 重新规划项目结构
   - 使用Codex重构：`codex "重构项目结构，按照[新结构]组织文件"`
   - 逐步迁移，保持功能正常

### 获取帮助
1. Codex CLI文档：`codex --help`
2. 查看示例项目
3. 在OpenClaw社区提问

## 🎯 开始开发！

现在你已经有了完整的开发指南，可以开始使用Codex CLI开发AI周报生成器了。建议按照以下顺序：

1. **今天**：完成第一阶段（核心功能）
2. **明天**：完成第二阶段（用户界面）
3. **后天**：开始第三阶段（工具集成）
4. **大后天**：完成测试和文档

祝你开发顺利！ 🚀