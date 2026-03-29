'use strict';

const form = document.getElementById('report-form');
const templateSelect = document.getElementById('template-select');
const healthPill = document.getElementById('health-pill');
const message = document.getElementById('message');
const previewFrame = document.getElementById('preview-frame');
const markdownOutput = document.getElementById('markdown-output');
const copyMarkdownButton = document.getElementById('copy-markdown');
const openHtmlLink = document.getElementById('open-html');
const downloadMdLink = document.getElementById('download-md');

let latestMarkdown = '';

function setMessage(text, type = 'idle') {
  message.textContent = text;
  message.dataset.state = type;
}

function setExportLink(element, href) {
  if (href) {
    element.href = href;
    element.classList.remove('disabled');
  } else {
    element.href = '#';
    element.classList.add('disabled');
  }
}

async function loadTemplates() {
  const response = await fetch('/api/templates');
  const result = await response.json();

  templateSelect.innerHTML = '';

  result.templates.forEach((template) => {
    const option = document.createElement('option');
    option.value = template.id;
    option.textContent = `${template.name}模板`;
    templateSelect.appendChild(option);
  });

  templateSelect.value = 'internet';
}

async function checkHealth() {
  try {
    const response = await fetch('/api/health');
    const result = await response.json();
    healthPill.textContent = result.ok ? `服务正常 · localhost:${result.port}` : '服务异常';
    healthPill.dataset.state = result.ok ? 'ok' : 'error';
  } catch (_error) {
    healthPill.textContent = '服务不可用';
    healthPill.dataset.state = 'error';
  }
}

function formToPayload() {
  const formData = new FormData(form);
  return Object.fromEntries(formData.entries());
}

async function generateReport() {
  setMessage('正在生成预览...', 'loading');

  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(formToPayload())
  });

  const result = await response.json();

  if (!response.ok || !result.ok) {
    throw new Error(result.error || '生成失败');
  }

  latestMarkdown = result.markdown;
  markdownOutput.textContent = latestMarkdown;
  previewFrame.srcdoc = result.previewHtml;
  setExportLink(openHtmlLink, result.files.html);
  setExportLink(downloadMdLink, result.files.markdown);
  setMessage('生成完成，右侧为即时预览。', 'success');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    await generateReport();
  } catch (error) {
    setMessage(error.message, 'error');
  }
});

copyMarkdownButton.addEventListener('click', async () => {
  if (!latestMarkdown) {
    setMessage('还没有可复制的 Markdown。', 'error');
    return;
  }

  try {
    await navigator.clipboard.writeText(latestMarkdown);
    setMessage('Markdown 已复制到剪贴板。', 'success');
  } catch (_error) {
    setMessage('复制失败，请手动复制。', 'error');
  }
});

async function boot() {
  await Promise.all([loadTemplates(), checkHealth()]);
  await generateReport();
}

boot().catch((error) => {
  setMessage(error.message, 'error');
});
