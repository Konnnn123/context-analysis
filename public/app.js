const inputText = document.getElementById('inputText');
const outputContent = document.getElementById('outputContent');
const charCount = document.getElementById('charCount');
const summarizeBtn = document.getElementById('summarizeBtn');
const clearBtn = document.getElementById('clearBtn');
const pasteBtn = document.getElementById('pasteBtn');
const copyBtn = document.getElementById('copyBtn');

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
    const response = await fetch('/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || '总结失败');
    }

    outputContent.innerHTML = renderMarkdown(data.result);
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
const saveConfig = document.getElementById('saveConfig');
const configStatus = document.getElementById('configStatus');
const providerSelect = document.getElementById('provider');
const baseUrlGroup = document.getElementById('baseUrlGroup');
const modelGroup = document.getElementById('modelGroup');

// Provider presets
const PROVIDERS = {
  anthropic: {
    baseUrl: '',
    model: '',
    needsUrl: false,
    needsModel: false,
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4',
    needsUrl: true,
    needsModel: true,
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

settingsBtn.addEventListener('click', async () => {
  settingsModal.classList.remove('hidden');
  await loadConfig();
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

async function loadConfig() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();

    // Determine provider from apiMode and baseUrl
    let provider = 'custom';
    if (config.apiMode === 'anthropic') {
      provider = 'anthropic';
    } else {
      const baseUrl = config.openaiBaseUrl || '';
      for (const [key, val] of Object.entries(PROVIDERS)) {
        if (val.baseUrl && baseUrl.includes(new URL(val.baseUrl).hostname)) {
          provider = key;
          break;
        }
      }
    }
    providerSelect.value = provider;

    const prov = PROVIDERS[provider];
    baseUrlGroup.classList.toggle('hidden', !prov.needsUrl);
    modelGroup.classList.toggle('hidden', !prov.needsModel);

    document.getElementById('baseUrl').value = config.openaiBaseUrl || prov.baseUrl;
    document.getElementById('modelName').value = config.openaiModel || prov.model;

    // Show key status
    const hasKey = config.apiMode === 'anthropic' ? config.hasAnthropicKey : config.hasOpenaiKey;
    const apiKeyInput = document.getElementById('apiKey');
    if (hasKey) {
      apiKeyInput.value = '';
      apiKeyInput.placeholder = '✅ 已配置（留空则保持不变）';
    } else {
      apiKeyInput.value = '';
      apiKeyInput.placeholder = '输入你的 API Key';
    }
  } catch (err) {
    console.error('Load config failed:', err);
  }
}

saveConfig.addEventListener('click', async () => {
  const provider = providerSelect.value;
  const apiKey = document.getElementById('apiKey').value;

  const config = {
    apiMode: provider === 'anthropic' ? 'anthropic' : 'openai',
    apiKey: apiKey,
    openaiBaseUrl: document.getElementById('baseUrl').value,
    openaiModel: document.getElementById('modelName').value,
  };

  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (response.ok) {
      configStatus.textContent = '✅ 配置已保存';
      setTimeout(() => { configStatus.textContent = ''; }, 2000);
    } else {
      const data = await response.json();
      configStatus.textContent = `❌ ${data.error}`;
    }
  } catch (err) {
    configStatus.textContent = `❌ ${err.message}`;
  }
});
