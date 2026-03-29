#!/usr/bin/env node

/**
 * 用户反馈收集工具
 * 用于市场验证阶段收集用户反馈
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

console.log('📝 AI周报生成器 - 用户反馈收集工具');
console.log('========================================');

// ANSI颜色代码
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

const log = {
  info: (msg) => console.log(`${colors.cyan}[INFO]${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}[ERROR]${colors.reset} ${msg}`),
  section: (msg) => {
    console.log();
    console.log(`${colors.magenta}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.magenta}${msg}${colors.reset}`);
    console.log(`${colors.magenta}${'='.repeat(60)}${colors.reset}`);
    console.log();
  }
};

// 创建命令行接口
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => {
    rl.question(query, resolve);
  });
}

async function collectFeedback() {
  try {
    log.section('用户反馈收集');
    
    console.log(`${colors.blue}感谢您参与AI周报生成器的测试！${colors.reset}`);
    console.log('您的反馈将帮助我们改进产品。');
    console.log('预计需要5-10分钟完成。');
    console.log();
    
    // 确认开始
    const confirm = await question(`${colors.yellow}是否开始反馈收集？(y/N): ${colors.reset}`);
    if (confirm.toLowerCase() !== 'y') {
      log.info('反馈收集取消');
      rl.close();
      return;
    }
    
    log.section('基本信息');
    
    // 收集基本信息
    const nickname = await question(`${colors.cyan}1. 您的昵称（可选）: ${colors.reset}`);
    const industry = await question(`${colors.cyan}2. 您的职业/行业: ${colors.reset}`);
    const usageScenario = await question(`${colors.cyan}3. 主要使用场景: ${colors.reset}`);
    
    log.section('使用体验');
    
    // 使用体验问题
    console.log(`${colors.blue}请回答以下问题（是/否）:${colors.reset}`);
    
    const installEasy = await question(`${colors.cyan}1. 安装过程是否顺利？ (y/N): ${colors.reset}`);
    const uiFriendly = await question(`${colors.cyan}2. 界面是否友好易用？ (y/N): ${colors.reset}`);
    const featuresMeet = await question(`${colors.cyan}3. 功能是否满足需求？ (y/N): ${colors.reset}`);
    const speedSatisfied = await question(`${colors.cyan}4. 生成速度是否满意？ (y/N): ${colors.reset}`);
    
    log.section('功能评价');
    
    // 功能评分（1-5分）
    console.log(`${colors.blue}请为以下功能评分（1-5分，5分为最高）:${colors.reset}`);
    
    const qualityScore = await question(`${colors.cyan}周报生成质量 (1-5): ${colors.reset}`);
    const templateScore = await question(`${colors.cyan}模板丰富程度 (1-5): ${colors.reset}`);
    const uxScore = await question(`${colors.cyan}用户体验 (1-5): ${colors.reset}`);
    const satisfactionScore = await question(`${colors.cyan}整体满意度 (1-5): ${colors.reset}`);
    
    log.section('改进建议');
    
    // 改进建议
    console.log(`${colors.blue}请提供改进建议:${colors.reset}`);
    
    const desiredFeature = await question(`${colors.cyan}1. 最希望添加的功能: ${colors.reset}`);
    const biggestProblem = await question(`${colors.cyan}2. 遇到的最大问题: ${colors.reset}`);
    const otherSuggestions = await question(`${colors.cyan}3. 其他建议: ${colors.reset}`);
    
    log.section('付费意愿');
    
    // 付费意愿
    console.log(`${colors.blue}关于付费意愿:${colors.reset}`);
    
    const willingToPay = await question(`${colors.cyan}1. 愿意为当前功能付费？ (y/N): ${colors.reset}`);
    
    let acceptablePrice = '';
    if (willingToPay.toLowerCase() === 'y') {
      console.log(`${colors.cyan}2. 可接受价格范围:${colors.reset}`);
      console.log('   a) 49元');
      console.log('   b) 99元');
      console.log('   c) 199元');
      console.log('   d) 其他');
      
      const priceChoice = await question(`${colors.cyan}请选择 (a/b/c/d): ${colors.reset}`);
      switch (priceChoice.toLowerCase()) {
        case 'a':
          acceptablePrice = '49元';
          break;
        case 'b':
          acceptablePrice = '99元';
          break;
        case 'c':
          acceptablePrice = '199元';
          break;
        case 'd':
          acceptablePrice = await question(`${colors.cyan}请输入其他价格: ${colors.reset}`);
          break;
        default:
          acceptablePrice = '未选择';
      }
    }
    
    const desiredPaidFeature = await question(`${colors.cyan}3. 希望增加的付费功能: ${colors.reset}`);
    
    log.section('附加信息');
    
    // 附加信息
    const referralSource = await question(`${colors.cyan}从哪里了解到本产品？: ${colors.reset}`);
    const contactInfo = await question(`${colors.cyan}联系方式（可选，用于后续跟进）: ${colors.reset}`);
    const additionalComments = await question(`${colors.cyan}其他意见或建议: ${colors.reset}`);
    
    // 整理反馈数据
    const feedbackData = {
      timestamp: new Date().toISOString(),
      version: 'v1.0.0',
      
      // 基本信息
      basicInfo: {
        nickname: nickname || '匿名',
        industry: industry || '未提供',
        usageScenario: usageScenario || '未提供'
      },
      
      // 使用体验
      experience: {
        installEasy: installEasy.toLowerCase() === 'y' ? '是' : '否',
        uiFriendly: uiFriendly.toLowerCase() === 'y' ? '是' : '否',
        featuresMeet: featuresMeet.toLowerCase() === 'y' ? '是' : '否',
        speedSatisfied: speedSatisfied.toLowerCase() === 'y' ? '是' : '否'
      },
      
      // 功能评分
      ratings: {
        qualityScore: parseInt(qualityScore) || 0,
        templateScore: parseInt(templateScore) || 0,
        uxScore: parseInt(uxScore) || 0,
        satisfactionScore: parseInt(satisfactionScore) || 0,
        averageScore: ((parseInt(qualityScore) || 0) + 
                      (parseInt(templateScore) || 0) + 
                      (parseInt(uxScore) || 0) + 
                      (parseInt(satisfactionScore) || 0)) / 4
      },
      
      // 改进建议
      suggestions: {
        desiredFeature: desiredFeature || '无',
        biggestProblem: biggestProblem || '无',
        otherSuggestions: otherSuggestions || '无'
      },
      
      // 付费意愿
      paymentWillingness: {
        willingToPay: willingToPay.toLowerCase() === 'y' ? '是' : '否',
        acceptablePrice: acceptablePrice || '未选择',
        desiredPaidFeature: desiredPaidFeature || '无'
      },
      
      // 附加信息
      additionalInfo: {
        referralSource: referralSource || '未提供',
        contactInfo: contactInfo || '未提供',
        additionalComments: additionalComments || '无'
      }
    };
    
    // 保存反馈数据
    await saveFeedback(feedbackData);
    
    // 显示感谢信息
    log.section('🎉 感谢您的反馈！');
    console.log(`${colors.green}您的反馈已成功保存。${colors.reset}`);
    console.log();
    console.log(`${colors.blue}反馈摘要:${colors.reset}`);
    console.log(`• 整体满意度: ${feedbackData.ratings.satisfactionScore}/5`);
    console.log(`• 平均评分: ${feedbackData.ratings.averageScore.toFixed(1)}/5`);
    console.log(`• 付费意愿: ${feedbackData.paymentWillingness.willingToPay}`);
    if (feedbackData.paymentWillingness.acceptablePrice) {
      console.log(`• 可接受价格: ${feedbackData.paymentWillingness.acceptablePrice}`);
    }
    console.log();
    console.log(`${colors.yellow}💡 您的反馈将帮助我们改进产品！${colors.reset}`);
    
    rl.close();
    
  } catch (error) {
    log.error(`反馈收集失败: ${error.message}`);
    console.error(error.stack);
    rl.close();
    process.exit(1);
  }
}

async function saveFeedback(feedbackData) {
  try {
    // 创建反馈目录
    const feedbackDir = 'user-feedback';
    if (!fs.existsSync(feedbackDir)) {
      fs.mkdirSync(feedbackDir, { recursive: true });
      log.info(`创建反馈目录: ${feedbackDir}`);
    }
    
    // 生成文件名
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `feedback-${timestamp}.json`;
    const filepath = path.join(feedbackDir, filename);
    
    // 保存文件
    fs.writeFileSync(filepath, JSON.stringify(feedbackData, null, 2), 'utf8');
    log.success(`反馈保存到: ${filepath}`);
    
    // 更新汇总文件
    await updateFeedbackSummary(feedbackData);
    
    return true;
    
  } catch (error) {
    throw new Error(`保存反馈失败: ${error.message}`);
  }
}

async function updateFeedbackSummary(feedbackData) {
  try {
    const summaryFile = 'user-feedback/summary.json';
    
    let summary = {
      totalFeedbacks: 0,
      averageScores: {
        quality: 0,
        templates: 0,
        ux: 0,
        satisfaction: 0,
        overall: 0
      },
      paymentWillingness: {
        yes: 0,
        no: 0,
        percentage: 0
      },
      priceAcceptance: {},
      commonSuggestions: [],
      lastUpdated: new Date().toISOString()
    };
    
    // 如果汇总文件存在，读取现有数据
    if (fs.existsSync(summaryFile)) {
      const existingData = fs.readFileSync(summaryFile, 'utf8');
      summary = JSON.parse(existingData);
    }
    
    // 更新统计数据
    summary.totalFeedbacks += 1;
    
    // 更新平均分
    const count = summary.totalFeedbacks;
    summary.averageScores.quality = 
      ((summary.averageScores.quality * (count - 1)) + feedbackData.ratings.qualityScore) / count;
    summary.averageScores.templates = 
      ((summary.averageScores.templates * (count - 1)) + feedbackData.ratings.templateScore) / count;
    summary.averageScores.ux = 
      ((summary.averageScores.ux * (count - 1)) + feedbackData.ratings.uxScore) / count;
    summary.averageScores.satisfaction = 
      ((summary.averageScores.satisfaction * (count - 1)) + feedbackData.ratings.satisfactionScore) / count;
    summary.averageScores.overall = 
      ((summary.averageScores.overall * (count - 1)) + feedbackData.ratings.averageScore) / count;
    
    // 更新付费意愿
    if (feedbackData.paymentWillingness.willingToPay === '是') {
      summary.paymentWillingness.yes += 1;
    } else {
      summary.paymentWillingness.no += 1;
    }
    summary.paymentWillingness.percentage = 
      (summary.paymentWillingness.yes / count) * 100;
    
    // 更新价格接受度
    const price = feedbackData.paymentWillingness.acceptablePrice;
    if (price && price !== '未选择') {
      if (!summary.priceAcceptance[price]) {
        summary.priceAcceptance[price] = 0;
      }
      summary.priceAcceptance[price] += 1;
    }
    
    // 更新常见建议
    if (feedbackData.suggestions.desiredFeature && 
        feedbackData.suggestions.desiredFeature !== '无') {
      summary.commonSuggestions.push({
        type: 'desiredFeature',
        content: feedbackData.suggestions.desiredFeature,
        timestamp: feedbackData.timestamp
      });
    }
    
    // 保存汇总文件
    fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2), 'utf8');
    log.success(`更新反馈汇总: ${summaryFile}`);
    
    // 生成报告
    await generateFeedbackReport(summary);
    
    return true;
    
  } catch (error) {
    log.warn(`更新反馈汇总失败: ${error.message}`);
    return false;
  }
}

async function generateFeedbackReport(summary) {
  try {
    const reportFile = 'user-feedback/report.md';
    
    const report = `# AI周报生成器 - 用户反馈报告

## 📊 统计摘要

### 基本信息
- **总反馈数量**: ${summary.totalFeedbacks}
- **最后更新时间**: ${new Date(summary.lastUpdated).toLocaleString()}

### 评分统计
| 项目 | 平均分 (1-5) |
|------|-------------|
| 周报生成质量 | ${summary.averageScores.quality.toFixed(1)} |
| 模板丰富程度 | ${summary.averageScores.templates.toFixed(1)} |
| 用户体验 | ${summary.averageScores.ux.toFixed(1)} |
| 整体满意度 | ${summary.averageScores.satisfaction.toFixed(1)} |
| **综合评分** | **${summary.averageScores.overall.toFixed(1)}** |

### 付费意愿分析
- **愿意付费**: ${summary.paymentWillingness.yes} 人
- **不愿付费**: ${summary.paymentWillingness.no} 人
- **付费意愿比例**: ${summary.paymentWillingness.percentage.toFixed(1)}%

### 价格接受度
${Object.entries(summary.priceAcceptance)
  .map(([price, count]) => `- ${price}: ${count} 人 (${((count / summary.totalFeedbacks) * 100).toFixed(1)}%)`)
  .join('\n')}

## 📈 关键发现

### 优势
1. **用户满意度**: ${summary.averageScores.satisfaction.toFixed(1)}/5
2. **功能完整性**: ${summary.averageScores.quality.toFixed(1)}/5
3. **用户体验**: ${summary.averageScores.ux.toFixed(1)}/5

### 改进机会
1. **付费转化**: ${summary.paymentWillingness.percentage.toFixed(1)}% 的付费意愿
2. **价格敏感度**: 需要优化定价策略
3. **功能扩展**: 根据用户建议添加新功能

## 🎯 行动建议

### 立即行动
1. **修复问题**: 根据用户反馈修复主要问题
2. **优化体验**: 改进安装流程和用户界面
3. **收集更多反馈**: 扩大测试用户范围

### 短期计划 (1个月内)
1. **功能优化**: 添加最需要的功能
2. **定价调整**: 根据价格接受度优化定价
3. **市场验证**: 验证产品市场匹配度

### 长期规划 (3个月内)
1. **商业化准备**: 建立付费系统
2. **产品扩展**: 开发Web界面和API
3. **生态建设**: 建立用户社区

## 📝 详细反馈

### 常见建议
${summary.commonSuggestions
  .slice(-10) // 最近10条建议
  .map(suggestion => `- **${suggestion.type}**: ${suggestion.content} (${new Date(suggestion.timestamp).toLocaleDateString()})`)
  .join('\n')}

## 🔄 下一步

### 数据收集
- 目标: 收集100+用户反馈
- 当前进度: ${summary.totalFeedbacks}/100
- 完成度: ${((summary.totalFeedbacks / 100) * 100).toFixed(1)}%

### 市场验证
- 验证用户需求匹配度
- 测试定价策略可行性
- 评估市场竞争优势

### 产品迭代
- 根据反馈优化产品
- 规划下一版本功能
- 准备正式发布

---

**报告生成时间**: ${new Date().toLocaleString()}
**数据来源**: 用户反馈收集工具
`;

    fs.writeFileSync(reportFile, report, 'utf8');
    log.success(`生成反馈报告: ${reportFile}`);
    
    return true;
    
  } catch (error) {
    log.warn(`生成反馈报告失败: ${error.message}`);
    return false;
  }
}

// 运行反馈收集
if (require.main === module) {
  collectFeedback().catch(error => {
    console.error(`${colors.red}❌ 反馈收集失败: ${error.message}${colors.reset}`);
    console.error(error.stack);
    process.exit(1);
  });
}

module.exports = {
  collectFeedback,
  saveFeedback,
  updateFeedbackSummary,
  generateFeedbackReport
};