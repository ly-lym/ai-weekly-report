# AI周报生成器

基于OpenClaw的AI周报自动生成工具，帮助职场人快速生成专业周报。

## ✨ 功能特性

- 🚀 **一键生成**：3分钟完成周报写作
- 🎯 **多行业模板**：互联网、销售、教育、行政、技术
- 📊 **智能优化**：AI优化表达，突出工作亮点
- 💾 **多种格式**：Markdown、Word、PDF、HTML输出
- 🔄 **数据导入**：支持日历、任务管理工具集成
- 🛡️ **数据安全**：本地运行，隐私保护

## 🚀 快速开始

### 安装依赖
```bash
npm install
```

### 配置环境变量
```bash
cp .env.example .env
# 编辑.env文件，配置你的API密钥
```

### 启动应用
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

### 使用命令行
```bash
# 交互式生成周报
node src/index.js generate

# 使用指定模板
node src/index.js generate --name "张三" --template sales

# 查看配置
node src/index.js config --list

# 查看模板
node src/index.js template --list
```

## 📁 项目结构

```
ai-weekly-report/
├── src/                    # 源代码
│   ├── core/              # 核心逻辑
│   ├── templates/         # 模板系统
│   ├── ui/               # 用户界面
│   └── utils/            # 工具函数
├── tests/                 # 测试代码
├── docs/                  # 文档
├── config/               # 配置文件
├── scripts/              # 构建脚本
└── package.json          # 项目配置
```

## 🔧 配置说明

### 模板配置
编辑 `config/default.yaml` 文件：

```yaml
templates:
  default: "internet"
  available:
    - internet
    - sales
    - education
    - administration
    - technical
```

### AI配置
在 `.env` 文件中配置AI提供商：

```
OPENAI_API_KEY=sk-your-api-key-here
AI_MODEL=gpt-4
AI_TEMPERATURE=0.7
```

## 📈 使用示例

### 基础使用
```bash
# 交互式生成
node src/index.js generate

# 指定参数生成
node src/index.js generate --name "李四" --template education --output "./reports/weekly.md"
```

### 配置管理
```bash
# 查看当前配置
node src/index.js config --list

# 查看可用模板
node src/index.js template --list
```

## 🧪 测试

运行测试：
```bash
npm test
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📞 支持

如有问题，请：
1. 查看文档
2. 提交Issue
3. 联系开发者