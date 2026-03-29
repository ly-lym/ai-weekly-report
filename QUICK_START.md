# 🚀 AI周报生成器 - 快速启动指南

## 📋 项目概述

AI周报生成器是一个基于OpenClaw的职场效率工具，帮助用户快速生成专业的周报。项目已完成5天的核心开发工作，包含完整的功能模块。

## 🎯 核心功能

### ✅ 已完成的功能：
1. **周报生成器核心** - 支持5个行业模板
2. **模板管理系统** - 模板的加载、缓存、管理
3. **配置管理系统** - 多环境配置支持
4. **日志系统** - 彩色输出和文件日志
5. **命令行界面** - 完整的CLI工具
6. **简化版入口** - 无需依赖即可运行

### 📁 项目结构：
```
ai-weekly-report/
├── src/                    # 源代码
│   ├── core/              # 核心逻辑
│   │   └── generator.js   # 周报生成器核心类
│   ├── templates/         # 模板系统
│   │   └── manager.js     # 模板管理器
│   ├── ui/               # 用户界面
│   ├── utils/            # 工具函数
│   │   ├── logger.js     # 日志工具
│   │   └── config.js     # 配置管理器
│   ├── index.js          # 完整版入口（需要依赖）
│   └── simple-index.js   # 简化版入口（无需依赖）
├── config/               # 配置文件
│   └── default.yaml      # 默认配置
├── tests/               # 测试代码
├── docs/               # 文档
└── package.json        # 项目配置
```

## 🏁 快速开始

### 方法1：使用简化版（无需安装依赖）
```bash
# 进入项目目录
cd ai-weekly-report

# 运行简化版
node src/simple-index.js

# 生成周报
node src/simple-index.js generate

# 查看配置
node src/simple-index.js config

# 查看模板
node src/simple-index.js template
```

### 方法2：使用完整版（需要安装依赖）
```bash
# 安装依赖（如果尚未安装）
npm install

# 运行完整版
node src/index-complete.js --help

# 生成周报
node src/index-complete.js generate --name "张三" --template sales

# 管理模板
node src/index-complete.js template --list

# 管理配置
node src/index-complete.js config --list
```

### 方法3：运行完整测试
```bash
# 运行所有功能测试
node test-all.js
```

## 🔧 配置说明

### 配置文件位置：
- `config/default.yaml` - 默认配置
- `config/development.yaml` - 开发环境配置
- `config/production.yaml` - 生产环境配置
- `.env` - 环境变量（从`.env.example`复制）

### 主要配置项：
```yaml
app:
  name: "AI周报助手"
  version: "1.0.0"
  environment: "development"

templates:
  default: "internet"
  available:
    - internet    # 互联网行业
    - sales      # 销售行业
    - education  # 教育行业
    - administration  # 行政行业
    - technical  # 技术行业

output:
  format: "markdown"
  save_path: "./reports"
  auto_save: true
```

## 📝 使用示例

### 示例1：快速生成周报
```bash
# 使用默认模板生成周报
node src/simple-index.js generate

# 使用指定模板和姓名
node src/simple-index.js generate --name "李四" --template education
```

### 示例2：查看所有功能
```bash
# 查看帮助
node src/simple-index.js

# 查看所有模板
node src/simple-index.js template

# 查看当前配置
node src/simple-index.js config
```

### 示例3：使用完整功能
```bash
# 安装依赖后使用完整版
npm install

# 查看完整版帮助
node src/index-complete.js --help

# 使用完整功能生成周报
node src/index-complete.js generate --name "王五" --template technical --format html
```

## 🧪 测试验证

### 运行测试套件：
```bash
# 运行完整测试
node test-all.js

# 测试结果将显示：
# ✅ 配置管理器测试通过
# ✅ 日志系统测试通过
# ✅ 模板管理器测试通过
# ✅ 周报生成器测试通过
# ✅ 命令行界面测试通过
```

### 验证生成的文件：
测试完成后，检查以下目录：
- `test-reports/` - 生成的测试周报
- `test-output/` - 测试输出文件
- `test-logs/` - 测试日志文件
- `test-config/` - 测试配置文件

## 🚀 高级功能

### 自定义模板：
1. 在`templates/`目录创建YAML模板文件
2. 参考现有模板格式
3. 重启应用或使用`template --reload`命令

### 环境配置：
1. 复制`.env.example`为`.env`
2. 配置AI API密钥等敏感信息
3. 使用不同环境配置文件

### 批量生成：
```bash
# 准备用户数据文件（JSON格式）
# 然后使用批量生成功能
node src/index-complete.js batch --file users.json --template internet
```

## 🔍 故障排除

### 常见问题：

1. **依赖安装失败**
   ```bash
   # 尝试安装核心依赖
   npm install commander chalk yaml
   ```

2. **配置文件不存在**
   ```bash
   # 从示例创建配置文件
   cp config/default.yaml.example config/default.yaml
   ```

3. **权限问题**
   ```bash
   # 确保有写入权限
   chmod +x src/simple-index.js
   ```

4. **Node.js版本问题**
   ```bash
   # 检查Node.js版本
   node --version  # 需要 >= 14.0.0
   ```

### 获取帮助：
- 查看帮助：`node src/simple-index.js`
- 查看日志：检查控制台输出或日志文件
- 调试模式：添加`--verbose`参数

## 📈 下一步计划

### 短期计划（已完成）：
- ✅ 基础框架搭建
- ✅ 核心功能开发
- ✅ 用户界面完善
- ✅ 配置系统集成
- ✅ 测试和文档

### 中期计划：
- 🔄 AI内容优化集成
- 🔄 更多输出格式支持
- 🔄 日历和任务集成
- 🔄 Web界面开发

### 长期计划：
- 🔄 团队协作功能
- 🔄 数据分析报表
- 🔄 移动端应用
- 🔄 企业级部署

## 🤝 贡献指南

### 开发流程：
1. Fork项目仓库
2. 创建功能分支
3. 开发新功能或修复bug
4. 运行测试确保通过
5. 提交Pull Request

### 代码规范：
- 使用ES6+语法
- 添加必要的注释
- 编写单元测试
- 更新相关文档

## 📞 支持与反馈

### 问题反馈：
1. 查看现有Issue
2. 创建新Issue描述问题
3. 提供复现步骤和环境信息

### 功能建议：
1. 查看Roadmap
2. 提交功能请求
3. 参与讨论和投票

## 🎉 开始使用！

现在你已经拥有了一个功能完整的AI周报生成器。立即开始使用：

```bash
cd ai-weekly-report
node src/simple-index.js generate
```

享受高效的周报写作体验！ 🚀