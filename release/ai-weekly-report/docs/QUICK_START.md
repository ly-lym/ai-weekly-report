# AI周报生成器 - 快速开始指南

## 🚀 立即开始

### 安装与运行

1. **进入项目目录**
   ```bash
   cd ai-weekly-report
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动交互式界面（推荐新手）**
   ```bash
   node src/cli/index.js interactive
   ```

4. **或使用命令行快速生成**
   ```bash
   node src/cli/index.js generate --name "你的姓名" --template internet
   ```

## 📖 使用方式

### 方式一：交互式界面（推荐）

启动交互式向导，按照提示操作：

```bash
node src/cli/index.js interactive
```

**特点**：
- 逐步引导，无需记忆命令
- 彩色界面，友好体验
- 支持所有功能：生成、模板管理、配置等

### 方式二：命令行快速生成

快速生成周报，适合熟练用户：

```bash
# 基本生成
node src/cli/index.js generate --name "张三" --template sales

# 使用JSON数据
node src/cli/index.js generate --name "李四" --template technical --data '{"completedWorks":[{"title":"项目开发","completion":"已完成"}]}'

# 启用AI优化
node src/cli/index.js generate --name "王五" --template internet --ai
```

### 方式三：批量生成

批量处理多份周报：

```bash
# 从JSON文件批量生成
node src/cli/index.js batch --file data/users.json --output-dir reports

# 从CSV文件批量生成
node src/cli/index.js batch --file data/users.csv --output-dir reports
```

## 📂 项目结构

```
ai-weekly-report/
├── src/                    # 源代码
│   ├── cli/               # 命令行界面
│   │   ├── index.js       # 主入口
│   │   └── interactive.js # 交互式界面
│   ├── core/              # 核心功能
│   │   └── generator.js   # 周报生成器
│   └── templates/         # 模板系统
│       └── manager.js     # 模板管理器
├── templates/             # 模板文件
│   ├── internet.yaml     # 互联网模板
│   ├── sales.yaml        # 销售模板
│   ├── education.yaml    # 教育模板
│   ├── administration.yaml # 行政模板
│   └── technical.yaml    # 技术模板
├── docs/                  # 文档
├── config/               # 配置文件
├── reports/              # 生成的周报
├── data/                 # 数据文件
└── package.json          # 项目配置
```

## 🎯 核心功能

### 1. 周报生成
- 支持5个行业模板
- 可自定义模板
- 支持AI内容优化
- 多种输出格式（Markdown、HTML等）

### 2. 模板管理
- 查看模板列表
- 创建自定义模板
- 编辑和删除模板
- 导入导出模板

### 3. 批量处理
- 从JSON/CSV文件批量生成
- 支持并发处理
- 生成详细报告
- 错误处理和重试

### 4. 系统配置
- 应用设置管理
- 路径配置
- 功能开关
- 主题和界面设置

## 📋 常用命令速查

### 生成相关
```bash
# 交互式生成
node src/cli/index.js interactive

# 快速生成
node src/cli/index.js generate --name "姓名" --template internet

# 批量生成
node src/cli/index.js batch --file data.json --output-dir reports
```

### 模板相关
```bash
# 查看模板列表
node src/cli/index.js template --list

# 查看模板详情
node src/cli/index.js template --view internet

# 交互式模板管理
node src/cli/index.js interactive
```

### 配置相关
```bash
# 查看配置
node src/cli/index.js config --show

# 交互式配置管理
node src/cli/index.js interactive
```

### 帮助相关
```bash
# 显示帮助
node src/cli/index.js help

# 显示版本
node src/cli/index.js --version
```

## 📝 数据格式

### 单用户数据格式（JSON）
```json
{
  "userName": "张三",
  "template": "internet",
  "completedWorks": [
    {
      "title": "项目开发",
      "completion": "已完成",
      "results": "代码提交1000行",
      "value": "提升开发效率"
    }
  ],
  "nextWeekPlans": [
    {
      "title": "功能测试",
      "goal": "完成测试用例",
      "expectedResults": "测试覆盖率90%",
      "schedule": "下周前三天"
    }
  ]
}
```

### 批量数据格式（JSON数组）
```json
[
  {
    "userName": "用户1",
    "template": "sales",
    "completedWorks": [...]
  },
  {
    "userName": "用户2",
    "template": "education",
    "completedWorks": [...]
  }
]
```

### CSV格式
```csv
userName,template,completedWorks
张三,internet,"[{""title"":""项目开发"",""completion"":""已完成""}]"
李四,sales,"[{""title"":""客户拜访"",""completion"":""已完成""}]"
```

## 🔧 高级功能

### AI内容优化
启用AI优化功能，提升周报质量：

```bash
node src/cli/index.js generate --name "姓名" --template internet --ai
```

**注意**：AI功能需要配置API密钥，目前为模拟功能。

### 自定义模板
创建适合自己行业的模板：

1. 启动交互式界面
2. 选择"管理模板"
3. 选择"创建新模板"
4. 按照向导操作

### 批量处理优化
- 支持并发处理，提升速度
- 自动错误重试机制
- 生成详细处理报告
- 支持断点续传

## 🚨 故障排除

### 常见问题

1. **依赖安装失败**
   ```bash
   # 清除缓存重试
   npm cache clean --force
   npm install
   ```

2. **模板加载失败**
   ```bash
   # 检查模板目录
   ls templates/
   
   # 重新初始化
   rm -rf node_modules
   npm install
   ```

3. **权限问题**
   ```bash
   # 确保有读写权限
   chmod -R 755 .
   ```

### 获取帮助

1. 查看详细帮助：
   ```bash
   node src/cli/index.js help
   ```

2. 运行功能测试：
   ```bash
   node test-core.js
   ```

3. 查看日志：
   ```bash
   # 启用调试模式
   node src/cli/index.js interactive --debug
   ```

## 📞 支持与反馈

### 文档资源
- 快速开始：`docs/QUICK_START.md`
- 开发指南：`CODEX_DEVELOPMENT_GUIDE.md`
- API文档：`docs/API.md`（待完善）

### 获取帮助
1. 查看内置帮助文档
2. 运行示例和测试
3. 查看错误日志
4. 联系开发者

### 报告问题
如遇到问题，请提供：
1. 错误信息
2. 操作步骤
3. 环境信息
4. 相关日志

---

**🎉 现在开始使用AI周报生成器，提升你的工作效率！**