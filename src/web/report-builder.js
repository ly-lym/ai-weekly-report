'use strict';

const TEMPLATE_MAP = {
  internet: {
    id: 'internet',
    name: '互联网',
    summary: '适合产品、运营、研发和增长相关周报。',
    sections: {
      completedWorks: '本周核心工作',
      problems: '问题与解决',
      nextWeekPlans: '下周重点计划',
      supportNeeds: '需要支持'
    },
    keywords: ['增长', '转化', '体验', '交付', '质量']
  },
  technical: {
    id: 'technical',
    name: '技术研发',
    summary: '适合开发、测试、运维和架构相关工作。',
    sections: {
      completedWorks: '开发与交付',
      problems: '技术问题与处理',
      nextWeekPlans: '下周技术计划',
      supportNeeds: '技术支持需求'
    },
    keywords: ['性能', '稳定性', '质量', '风险', '发布']
  },
  sales: {
    id: 'sales',
    name: '销售',
    summary: '适合客户推进、业绩跟进和市场反馈类周报。',
    sections: {
      completedWorks: '客户推进与业绩',
      problems: '阻塞与应对',
      nextWeekPlans: '下周销售动作',
      supportNeeds: '资源支持需求'
    },
    keywords: ['客户', '商机', '跟进', '签约', '回款']
  },
  education: {
    id: 'education',
    name: '教育',
    summary: '适合教学、教研和班级管理工作。',
    sections: {
      completedWorks: '本周教学工作',
      problems: '问题与改进',
      nextWeekPlans: '下周教学安排',
      supportNeeds: '教学资源支持'
    },
    keywords: ['教学', '反馈', '进度', '质量', '改进']
  },
  administration: {
    id: 'administration',
    name: '行政',
    summary: '适合行政、运营支持和流程管理工作。',
    sections: {
      completedWorks: '本周事务推进',
      problems: '流程问题与处理',
      nextWeekPlans: '下周事务计划',
      supportNeeds: '协同支持需求'
    },
    keywords: ['流程', '协同', '执行', '支持', '效率']
  }
};

function getTemplates() {
  return Object.values(TEMPLATE_MAP);
}

function getTemplate(templateId) {
  return TEMPLATE_MAP[templateId] || TEMPLATE_MAP.internet;
}

function normalizeLines(value) {
  if (!value) {
    return [];
  }

  return String(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getWeekNumber(date = new Date()) {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = Math.floor((date - startOfYear) / 86400000);
  return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
}

function buildHighlights(model) {
  const highlights = [];

  if (model.completedWorks.length > 0) {
    highlights.push(`本周共推进 ${model.completedWorks.length} 项重点工作，整体节奏稳定。`);
  }

  if (model.problems.length > 0) {
    highlights.push(`已识别并处理 ${model.problems.length} 个主要问题，风险暴露更加及时。`);
  }

  if (model.summary) {
    highlights.push('周报已沉淀为结构化表达，便于直接同步给上级或团队。');
  }

  if (highlights.length === 0) {
    highlights.push('本周工作推进平稳，输出结构清晰。');
  }

  return highlights.slice(0, 3);
}

function buildSuggestions(model, template) {
  const suggestions = [];

  suggestions.push('下周继续将事项量化，优先补充结果数据或影响范围。');

  if (model.problems.length === 0) {
    suggestions.push('建议补充潜在风险或外部依赖，避免周报只呈现完成项。');
  } else {
    suggestions.push('建议将问题拆分为原因、动作、结果三段，便于管理层快速判断。');
  }

  suggestions.push(`可适当突出关键词：${template.keywords.join('、')}。`);

  return suggestions.slice(0, 3);
}

function buildModel(payload = {}) {
  const template = getTemplate(payload.template);

  return {
    template,
    userName: String(payload.userName || '').trim(),
    department: String(payload.department || '').trim(),
    role: String(payload.role || '').trim(),
    weekRange: String(payload.weekRange || '').trim(),
    summary: String(payload.summary || '').trim(),
    completedWorks: normalizeLines(payload.completedWorks),
    problems: normalizeLines(payload.problems),
    nextWeekPlans: normalizeLines(payload.nextWeekPlans),
    supportNeeds: normalizeLines(payload.supportNeeds),
    generatedAt: new Date(),
    weekNumber: getWeekNumber(new Date())
  };
}

function renderListMarkdown(items, emptyText) {
  if (!items.length) {
    return `${emptyText}\n`;
  }

  return items.map((item, index) => `${index + 1}. ${item}`).join('\n') + '\n';
}

function renderListHtml(items, emptyText) {
  if (!items.length) {
    return `<p class="empty">${escapeHtml(emptyText)}</p>`;
  }

  return `<ol>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ol>`;
}

function buildMarkdown(model) {
  const metaLines = [
    `- 姓名：${model.userName}`,
    `- 模板：${model.template.name}`,
    model.department ? `- 部门：${model.department}` : null,
    model.role ? `- 岗位：${model.role}` : null,
    model.weekRange ? `- 周期：${model.weekRange}` : `- 周次：第 ${model.weekNumber} 周`
  ].filter(Boolean);

  const highlights = buildHighlights(model);
  const suggestions = buildSuggestions(model, model.template);

  return [
    `# AI 周报 - ${model.userName}`,
    '',
    ...metaLines,
    '',
    model.summary ? `> 摘要：${model.summary}` : null,
    model.summary ? '' : null,
    `## 一、${model.template.sections.completedWorks}`,
    renderListMarkdown(model.completedWorks, '本周暂无补充内容。').trimEnd(),
    '',
    `## 二、${model.template.sections.problems}`,
    renderListMarkdown(model.problems, '本周暂无重大问题。').trimEnd(),
    '',
    `## 三、${model.template.sections.nextWeekPlans}`,
    renderListMarkdown(model.nextWeekPlans, '下周计划待补充。').trimEnd(),
    '',
    `## 四、${model.template.sections.supportNeeds}`,
    renderListMarkdown(model.supportNeeds, '当前暂无额外支持需求。').trimEnd(),
    '',
    '## 五、亮点与建议',
    '### 工作亮点',
    renderListMarkdown(highlights, '暂无亮点。').trimEnd(),
    '',
    '### 改进建议',
    renderListMarkdown(suggestions, '暂无建议。').trimEnd(),
    ''
  ]
    .filter((line) => line !== null)
    .join('\n');
}

function buildHtml(model, markdown) {
  const highlights = buildHighlights(model);
  const suggestions = buildSuggestions(model, model.template);
  const generatedAt = model.generatedAt.toLocaleString('zh-CN', { hour12: false });

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI 周报 - ${escapeHtml(model.userName)}</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f4efe7;
      --card: rgba(255,255,255,0.82);
      --ink: #1f2937;
      --muted: #5b6472;
      --accent: #c2410c;
      --accent-soft: #ffedd5;
      --line: rgba(31,41,55,0.12);
      --shadow: 0 24px 60px rgba(88, 56, 24, 0.12);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Microsoft YaHei UI", "Segoe UI", sans-serif;
      color: var(--ink);
      background:
        radial-gradient(circle at top right, rgba(194,65,12,0.12), transparent 32%),
        radial-gradient(circle at left center, rgba(15,118,110,0.10), transparent 28%),
        linear-gradient(180deg, #fffaf3 0%, var(--bg) 100%);
      padding: 40px 20px;
    }
    .page {
      max-width: 920px;
      margin: 0 auto;
      background: var(--card);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.65);
      border-radius: 28px;
      overflow: hidden;
      box-shadow: var(--shadow);
    }
    .hero {
      padding: 36px 40px 28px;
      background:
        linear-gradient(135deg, rgba(194,65,12,0.12), rgba(15,118,110,0.10)),
        linear-gradient(180deg, rgba(255,255,255,0.94), rgba(255,255,255,0.75));
      border-bottom: 1px solid var(--line);
    }
    .eyebrow {
      font-size: 13px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 14px;
    }
    h1 {
      margin: 0;
      font-size: clamp(30px, 5vw, 48px);
      line-height: 1.02;
    }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 18px;
    }
    .meta span {
      padding: 8px 12px;
      border-radius: 999px;
      font-size: 14px;
      color: var(--muted);
      background: rgba(255,255,255,0.72);
      border: 1px solid rgba(255,255,255,0.75);
    }
    .content {
      padding: 32px 40px 40px;
      display: grid;
      gap: 22px;
    }
    .summary {
      margin: 0;
      padding: 18px 20px;
      border-radius: 18px;
      background: var(--accent-soft);
      color: #7c2d12;
      font-size: 16px;
      line-height: 1.7;
    }
    section {
      background: rgba(255,255,255,0.72);
      border: 1px solid var(--line);
      border-radius: 22px;
      padding: 22px 24px;
    }
    h2 {
      margin: 0 0 14px;
      font-size: 22px;
    }
    h3 {
      margin: 20px 0 10px;
      font-size: 16px;
      color: var(--muted);
    }
    ol, ul {
      margin: 0;
      padding-left: 20px;
    }
    li {
      margin: 0 0 10px;
      line-height: 1.7;
    }
    .empty {
      margin: 0;
      color: var(--muted);
    }
    .footer {
      padding: 18px 40px 32px;
      color: var(--muted);
      font-size: 13px;
    }
    @media (max-width: 720px) {
      body { padding: 16px; }
      .hero, .content, .footer { padding-left: 20px; padding-right: 20px; }
      .hero { padding-top: 24px; }
    }
  </style>
</head>
<body>
  <main class="page">
    <header class="hero">
      <div class="eyebrow">AI Weekly Report</div>
      <h1>${escapeHtml(model.userName)} 的周报</h1>
      <div class="meta">
        <span>模板：${escapeHtml(model.template.name)}</span>
        ${model.department ? `<span>部门：${escapeHtml(model.department)}</span>` : ''}
        ${model.role ? `<span>岗位：${escapeHtml(model.role)}</span>` : ''}
        <span>${escapeHtml(model.weekRange || `第 ${model.weekNumber} 周`)}</span>
      </div>
    </header>
    <div class="content">
      ${model.summary ? `<p class="summary">${escapeHtml(model.summary)}</p>` : ''}
      <section>
        <h2>一、${escapeHtml(model.template.sections.completedWorks)}</h2>
        ${renderListHtml(model.completedWorks, '本周暂无补充内容。')}
      </section>
      <section>
        <h2>二、${escapeHtml(model.template.sections.problems)}</h2>
        ${renderListHtml(model.problems, '本周暂无重大问题。')}
      </section>
      <section>
        <h2>三、${escapeHtml(model.template.sections.nextWeekPlans)}</h2>
        ${renderListHtml(model.nextWeekPlans, '下周计划待补充。')}
      </section>
      <section>
        <h2>四、${escapeHtml(model.template.sections.supportNeeds)}</h2>
        ${renderListHtml(model.supportNeeds, '当前暂无额外支持需求。')}
      </section>
      <section>
        <h2>五、亮点与建议</h2>
        <h3>工作亮点</h3>
        ${renderListHtml(highlights, '暂无亮点。')}
        <h3>改进建议</h3>
        ${renderListHtml(suggestions, '暂无建议。')}
      </section>
    </div>
    <div class="footer">
      生成时间：${escapeHtml(generatedAt)} | 导出字数：${escapeHtml(String(markdown.length))}
    </div>
  </main>
</body>
</html>`;
}

function buildReportArtifacts(payload = {}) {
  const model = buildModel(payload);

  if (!model.userName) {
    throw new Error('请输入姓名');
  }

  const markdown = buildMarkdown(model);
  const html = buildHtml(model, markdown);

  return {
    model,
    markdown,
    html
  };
}

module.exports = {
  buildReportArtifacts,
  getTemplates
};
