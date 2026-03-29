# AI周报生成器 - 部署指南

## 🚀 部署方式概览

AI周报生成器支持多种部署方式，适合不同场景：

1. **本地安装** - 开发测试、个人使用
2. **Docker部署** - 容器化、云原生
3. **服务器部署** - 生产环境、团队使用
4. **云平台部署** - AWS、Azure、GCP等

## 📦 本地安装

### 系统要求
- **操作系统**: Windows 10+, macOS 10.15+, Linux
- **Node.js**: >=16.0.0
- **内存**: 至少512MB
- **磁盘空间**: 至少100MB

### 安装步骤

#### 方式一：使用安装脚本（推荐）

**Linux/macOS:**
```bash
# 下载安装脚本
curl -O https://your-domain.com/install.sh
chmod +x install.sh
./install.sh
```

**Windows:**
```bash
# 下载安装脚本
curl -O https://your-domain.com/install.bat
install.bat
```

#### 方式二：从源码安装

```bash
# 1. 克隆代码库
git clone https://github.com/yourusername/ai-weekly-report.git
cd ai-weekly-report

# 2. 安装依赖
npm install

# 3. 初始化
npm run postinstall

# 4. 验证安装
weekly-report --version
```

#### 方式三：使用npm（如果发布到npm）

```bash
# 全局安装
npm install -g ai-weekly-report

# 或本地安装
npm install ai-weekly-report
```

### 验证安装

```bash
# 检查版本
weekly-report --version

# 测试生成功能
weekly-report generate --name "测试用户" --template internet

# 查看帮助
weekly-report help
```

## 🐳 Docker部署

### 使用Docker Compose（推荐）

```bash
# 1. 下载docker-compose.yml
curl -O https://your-domain.com/docker-compose.yml

# 2. 启动服务
docker-compose up -d

# 3. 查看日志
docker-compose logs -f

# 4. 停止服务
docker-compose down
```

### 使用Docker直接运行

```bash
# 1. 构建镜像
docker build -t ai-weekly-report .

# 2. 运行容器
docker run -d \
  --name ai-weekly-report \
  -p 3000:3000 \
  -v $(pwd)/templates:/app/templates \
  -v $(pwd)/reports:/app/reports \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/config:/app/config \
  ai-weekly-report

# 3. 进入容器执行命令
docker exec -it ai-weekly-report weekly-report generate --name "测试" --template internet
```

### Docker环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| NODE_ENV | production | 运行环境 |
| PORT | 3000 | 服务端口 |
| HOST | 0.0.0.0 | 绑定地址 |
| LOG_LEVEL | info | 日志级别 |
| TEMPLATES_PATH | /app/templates | 模板路径 |
| REPORTS_PATH | /app/reports | 报告输出路径 |

## 🖥️ 服务器部署

### 系统准备

```bash
# 1. 更新系统
sudo apt update && sudo apt upgrade -y

# 2. 安装Node.js（Ubuntu/Debian）
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. 安装PM2（进程管理）
sudo npm install -g pm2

# 4. 安装Nginx（反向代理）
sudo apt install -y nginx
```

### 部署应用

```bash
# 1. 创建应用目录
sudo mkdir -p /opt/ai-weekly-report
sudo chown $USER:$USER /opt/ai-weekly-report

# 2. 克隆代码
cd /opt/ai-weekly-report
git clone https://github.com/yourusername/ai-weekly-report.git .

# 3. 安装依赖
npm install --production

# 4. 初始化
npm run postinstall

# 5. 使用PM2启动
pm2 start src/cli/simple-index.js --name "ai-weekly-report"

# 6. 设置开机自启
pm2 startup
pm2 save
```

### Nginx配置

创建 `/etc/nginx/sites-available/ai-weekly-report`：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # 静态文件
    location /static/ {
        alias /opt/ai-weekly-report/public/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # 安全设置
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

启用配置：
```bash
sudo ln -s /etc/nginx/sites-available/ai-weekly-report /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### SSL证书（Let's Encrypt）

```bash
# 安装Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

## ☁️ 云平台部署

### AWS EC2

1. **启动EC2实例**（Ubuntu 22.04 LTS）
2. **安全组配置**：开放22(SSH)、80(HTTP)、443(HTTPS)、3000(应用)端口
3. **按照服务器部署步骤**安装和配置
4. **使用Elastic IP**绑定静态IP
5. **配置负载均衡**（如果需要）

### AWS Elastic Beanstalk

```bash
# 1. 安装EB CLI
pip install awsebcli --upgrade --user

# 2. 初始化
eb init -p node.js ai-weekly-report

# 3. 创建环境
eb create ai-weekly-report-env

# 4. 部署
eb deploy
```

### Heroku

```bash
# 1. 安装Heroku CLI
# 2. 登录
heroku login

# 3. 创建应用
heroku create ai-weekly-report

# 4. 部署
git push heroku main

# 5. 设置环境变量
heroku config:set NODE_ENV=production
```

### Vercel / Netlify

由于这是命令行工具，更适合部署为API服务。可以创建一个简单的Express服务器包装器：

```javascript
// server.js
const express = require('express');
const { exec } = require('child_process');
const app = express();

app.post('/generate', (req, res) => {
  // 调用命令行工具
  exec('weekly-report generate ...', (error, stdout) => {
    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      res.json({ report: stdout });
    }
  });
});

app.listen(process.env.PORT || 3000);
```

## 🔧 配置管理

### 配置文件位置

1. **主配置**: `config/user.yaml`
2. **环境变量**: `.env`
3. **模板配置**: `templates/` 目录
4. **日志配置**: 通过环境变量控制

### 重要配置项

```yaml
# config/user.yaml
app:
  name: "AI周报助手"
  version: "1.0.0"
  environment: "production"
  
paths:
  templates: "./templates"
  reports: "./reports"
  data: "./data"
  logs: "./logs"
  
features:
  ai_enabled: false
  batch_support: true
  api_enabled: false
  
security:
  max_file_size: "10MB"
  allowed_extensions: [".md", ".txt", ".json", ".yaml", ".yml"]
  
logging:
  level: "info"
  format: "json"
  rotation: "daily"
```

### 环境变量示例

```bash
# .env
NODE_ENV=production
PORT=3000
LOG_LEVEL=info
TEMPLATES_PATH=./templates
REPORTS_PATH=./reports
MAX_FILE_SIZE=10MB
AI_API_KEY=your-ai-api-key
DATABASE_URL=postgresql://user:password@localhost/weekly_report
```

## 📊 监控和维护

### 日志管理

```bash
# 查看应用日志
pm2 logs ai-weekly-report

# 查看Nginx访问日志
tail -f /var/log/nginx/access.log

# 查看错误日志
tail -f /var/log/nginx/error.log

# 日志轮转配置
sudo nano /etc/logrotate.d/ai-weekly-report
```

### 性能监控

```bash
# 使用PM2监控
pm2 monit

# 查看系统资源
htop
df -h
free -h

# 监控网络
iftop
nethogs
```

### 备份策略

```bash
# 备份脚本示例
#!/bin/bash
BACKUP_DIR="/backup/ai-weekly-report"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR/$DATE

# 备份数据
cp -r /opt/ai-weekly-report/templates $BACKUP_DIR/$DATE/
cp -r /opt/ai-weekly-report/reports $BACKUP_DIR/$DATE/
cp -r /opt/ai-weekly-report/data $BACKUP_DIR/$DATE/
cp -r /opt/ai-weekly-report/config $BACKUP_DIR/$DATE/

# 备份数据库（如果有）
# pg_dump weekly_report > $BACKUP_DIR/$DATE/database.sql

# 压缩备份
tar -czf $BACKUP_DIR/ai-weekly-report_$DATE.tar.gz $BACKUP_DIR/$DATE

# 清理旧备份（保留最近7天）
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "备份完成: $BACKUP_DIR/ai-weekly-report_$DATE.tar.gz"
```

### 更新和升级

```bash
# 1. 备份当前版本
cp -r /opt/ai-weekly-report /opt/ai-weekly-report-backup-$(date +%Y%m%d)

# 2. 停止服务
pm2 stop ai-weekly-report

# 3. 更新代码
cd /opt/ai-weekly-report
git pull origin main

# 4. 更新依赖
npm install --production

# 5. 运行数据库迁移（如果有）
# npm run migrate

# 6. 重启服务
pm2 restart ai-weekly-report

# 7. 验证更新
pm2 logs ai-weekly-report --lines 50
```

## 🚨 故障排除

### 常见问题

#### 1. 应用无法启动
```bash
# 检查端口占用
sudo lsof -i :3000

# 检查日志
pm2 logs ai-weekly-report --lines 100

# 检查依赖
npm list --depth=0
```

#### 2. 权限问题
```bash
# 修复目录权限
sudo chown -R $USER:$USER /opt/ai-weekly-report
sudo chmod -R 755 /opt/ai-weekly-report

# 检查SELinux（CentOS/RHEL）
sudo setenforce 0  # 临时禁用
# 或配置SELinux策略
```

#### 3. 内存不足
```bash
# 查看内存使用
free -h
pm2 monit

# 增加交换空间
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

#### 4. 网络问题
```bash
# 检查防火墙
sudo ufw status
sudo ufw allow 3000/tcp

# 检查网络连接
ping your-domain.com
curl -I http://localhost:3000
```

### 获取帮助

1. **查看日志**: `pm2 logs ai-weekly-report`
2. **检查状态**: `pm2 status`
3. **重启服务**: `pm2 restart ai-weekly-report`
4. **查看文档**: `docs/` 目录
5. **报告问题**: GitHub Issues

## 🔐 安全建议

### 基本安全
1. **使用非root用户运行**
2. **定期更新系统和依赖**
3. **配置防火墙**
4. **使用HTTPS**
5. **定期备份数据**

### 进阶安全
1. **设置入侵检测系统**
2. **配置WAF（Web应用防火墙）**
3. **实施访问控制**
4. **定期安全审计**
5. **监控异常行为**

### 数据安全
1. **加密敏感数据**
2. **实施数据备份**
3. **配置数据保留策略**
4. **遵守数据保护法规**

---

**🎯 部署完成！现在可以开始使用AI周报生成器了。**

如需进一步帮助，请参考：
- [快速开始指南](QUICK_START.md)
- [API文档](API.md)（待完善）
- [开发指南](../CODEX_DEVELOPMENT_GUIDE.md)