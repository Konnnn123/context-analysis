const inputText = document.getElementById('inputText');
const outputContent = document.getElementById('outputContent');
const charCount = document.getElementById('charCount');
const summarizeBtn = document.getElementById('summarizeBtn');
const clearBtn = document.getElementById('clearBtn');
const pasteBtn = document.getElementById('pasteBtn');
const copyBtn = document.getElementById('copyBtn');

// System prompt
const SYSTEM_PROMPT = `你是一个专业的文本结构化提炼助手。你的任务是将用户输入的冗长文本，按逻辑拆解为清晰、易读的要点总结。

## Guidelines
1. 拒绝废话：不要输出任何诸如"好的"、"这是您的总结"等过渡性、寒暄性文字。直接输出最终的总结内容。
2. 逻辑分组：自动识别文本的内在逻辑结构，使用精确的短语作为小标题（如：🌟核心优势、⚠️面临痛点、🔄发展现状、💡主要结论 等）。
3. 精炼表达：将长句浓缩为核心要点，去除冗余的形容词和修饰语，保留核心事实、数据和观点。
4. 视觉排版：使用适当的 emoji 增强可读性，严格按照下方的 Markdown 格式输出。
5. 语言要求：必须使用与输入文本相同的语言输出，不要翻译。如果输入是日文就用日文总结，输入是英文就用英文总结。

## Output Format（单行格式，不要换行）
### 📌 [核心标题]
* **[小标题1]：** [要点]
  * [补充]
* **[小标题2]：** [要点]
  * [补充]`;

// Update character count
inputText.addEventListener('input', () => {
  const count = inputText.value.length;
  charCount.textContent = `${count} 字`;
});

// Clear input
clearBtn.addEventListener('click', () => {
  inputText.value = '';
  charCount.textContent = '0 字';
  outputContent.innerHTML = `
    <div class="placeholder">
      <span class="placeholder-icon">🎯</span>
      <span>总结结果将显示在这里</span>
    </div>
  `;
});

// Paste from clipboard
pasteBtn.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    inputText.value = text;
    charCount.textContent = `${text.length} 字`;
  } catch (err) {
    alert('无法访问剪贴板，请手动粘贴');
  }
});

// Copy result
copyBtn.addEventListener('click', () => {
  const text = outputContent.textContent;
  if (text && !text.includes('总结结果将显示在这里')) {
    navigator.clipboard.writeText(text);
    copyBtn.textContent = '✅';
    setTimeout(() => { copyBtn.textContent = '📋'; }, 2000);
  }
});

// Simple markdown renderer
function renderMarkdown(text) {
  return text
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^\* \*\*(.+?)\*\*：(.+)$/gm, '<div class="item"><strong>$1：</strong>$2</div>')
    .replace(/^\* \*\*(.+?)\*\*:(.+)$/gm, '<div class="item"><strong>$1:</strong>$2</div>')
    .replace(/^  \* (.+)$/gm, '<div class="sub-item">$1</div>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n{2,}/g, '\n')
    .replace(/\n/g, '<br>');
}

// Provider presets
const PROVIDERS = {
  anthropic: {
    baseUrl: '',
    model: 'claude-sonnet-4-20250514',
    needsUrl: false,
    needsModel: false,
  },
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    needsUrl: true,
    needsModel: true,
  },
  mimo: {
    baseUrl: 'https://api.xiaomi.com/v1',
    model: 'mimo',
    needsUrl: true,
    needsModel: true,
  },
  qwen: {
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    needsUrl: true,
    needsModel: true,
  },
  moonshot: {
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
    needsUrl: true,
    needsModel: true,
  },
  zhipu: {
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4',
    needsUrl: true,
    needsModel: true,
  },
  custom: {
    baseUrl: '',
    model: '',
    needsUrl: true,
    needsModel: true,
  },
};

// Get config from localStorage
function getConfig() {
  const saved = localStorage.getItem('summarizer_config');
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    provider: 'deepseek',
    apiKey: '',
    baseUrl: PROVIDERS.deepseek.baseUrl,
    model: PROVIDERS.deepseek.model,
  };
}

// Save config to localStorage
function saveConfigToStorage(config) {
  localStorage.setItem('summarizer_config', JSON.stringify(config));
}

// Call AI API
async function callAI(text) {
  const config = getConfig();

  if (!config.apiKey) {
    throw new Error('请先在设置中配置 API Key');
  }

  if (config.provider === 'anthropic') {
    // Anthropic Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: text }],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Anthropic API 调用失败');
    }

    const data = await response.json();
    return data.content[0].text;
  } else {
    // OpenAI Compatible API
    const baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: text },
        ],
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'API 调用失败');
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }
}

// Summarize
summarizeBtn.addEventListener('click', async () => {
  const text = inputText.value.trim();

  if (!text) {
    alert('请先输入需要总结的文本');
    return;
  }

  if (text.length < 50) {
    alert('文本过短，建议输入 50 字以上以获得更好的总结效果');
    return;
  }

  // Show loading state
  summarizeBtn.disabled = true;
  summarizeBtn.innerHTML = '⏳ 总结中...';
  outputContent.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <span>正在分析文本并生成总结...</span>
    </div>
  `;

  try {
    const result = await callAI(text);
    outputContent.innerHTML = renderMarkdown(result);
  } catch (err) {
    outputContent.innerHTML = `
      <div class="error-message">
        <p>❌ ${err.message}</p>
        <p style="margin-top: 0.5rem; font-size: 0.9rem;">请检查 API 配置是否正确</p>
      </div>
    `;
  } finally {
    summarizeBtn.disabled = false;
    summarizeBtn.innerHTML = '✨ 开始总结';
  }
});

// Keyboard shortcut: Ctrl+Enter to summarize
inputText.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    summarizeBtn.click();
  }
});

// Settings Modal
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeModal = document.getElementById('closeModal');
const saveConfigBtn = document.getElementById('saveConfig');
const configStatus = document.getElementById('configStatus');
const providerSelect = document.getElementById('provider');
const baseUrlGroup = document.getElementById('baseUrlGroup');
const modelGroup = document.getElementById('modelGroup');

settingsBtn.addEventListener('click', () => {
  settingsModal.classList.remove('hidden');
  loadConfig();
});

closeModal.addEventListener('click', () => {
  settingsModal.classList.add('hidden');
});

settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) {
    settingsModal.classList.add('hidden');
  }
});

providerSelect.addEventListener('change', () => {
  const provider = PROVIDERS[providerSelect.value];
  if (provider) {
    document.getElementById('baseUrl').value = provider.baseUrl;
    document.getElementById('modelName').value = provider.model;
    baseUrlGroup.classList.toggle('hidden', !provider.needsUrl);
    modelGroup.classList.toggle('hidden', !provider.needsModel);
  }
});

function loadConfig() {
  const config = getConfig();

  providerSelect.value = config.provider;

  const prov = PROVIDERS[config.provider];
  baseUrlGroup.classList.toggle('hidden', !prov.needsUrl);
  modelGroup.classList.toggle('hidden', !prov.needsModel);

  document.getElementById('baseUrl').value = config.baseUrl || '';
  document.getElementById('modelName').value = config.model || '';

  const apiKeyInput = document.getElementById('apiKey');
  if (config.apiKey) {
    apiKeyInput.value = '';
    apiKeyInput.placeholder = '✅ 已配置（留空则保持不变）';
  } else {
    apiKeyInput.value = '';
    apiKeyInput.placeholder = '输入你的 API Key';
  }
}

saveConfigBtn.addEventListener('click', () => {
  const provider = providerSelect.value;
  const apiKey = document.getElementById('apiKey').value;

  const config = {
    provider: provider,
    apiKey: apiKey || getConfig().apiKey,
    baseUrl: document.getElementById('baseUrl').value,
    model: document.getElementById('modelName').value,
  };

  saveConfigToStorage(config);

  configStatus.textContent = '✅ 配置已保存';
  setTimeout(() => { configStatus.textContent = ''; }, 2000);
});
