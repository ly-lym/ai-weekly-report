'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const { buildReportArtifacts, getTemplates } = require('./report-builder');

const app = express();
const port = Number(process.env.PORT || 3000);
const rootDir = path.resolve(__dirname, '..', '..');
const publicDir = path.join(rootDir, 'public');
const reportsDir = path.join(rootDir, 'reports');

app.use(express.json({ limit: '1mb' }));
app.use(express.static(publicDir));
app.use('/reports', express.static(reportsDir));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    name: 'ai-weekly-report-web',
    port
  });
});

app.get('/api/templates', (_req, res) => {
  res.json({
    ok: true,
    templates: getTemplates()
  });
});

app.post('/api/generate', (req, res) => {
  try {
    const { markdown, html, model } = buildReportArtifacts(req.body || {});
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeName = model.userName.replace(/[^\p{L}\p{N}_-]+/gu, '_');
    const htmlFileName = `${timestamp}_${safeName}.html`;
    const mdFileName = `${timestamp}_${safeName}.md`;

    fs.mkdirSync(reportsDir, { recursive: true });
    fs.writeFileSync(path.join(reportsDir, htmlFileName), html, 'utf8');
    fs.writeFileSync(path.join(reportsDir, mdFileName), markdown, 'utf8');

    res.json({
      ok: true,
      markdown,
      previewHtml: html,
      files: {
        html: `/reports/${htmlFileName}`,
        markdown: `/reports/${mdFileName}`
      }
    });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error.message || '生成失败'
    });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(port, () => {
  console.log(`Web UI is running at http://localhost:${port}`);
});
