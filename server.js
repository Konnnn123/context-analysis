require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// System prompt for text summarization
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

// Anthropic Claude API
async function callAnthropic(text) {
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: text }],
  });

  return message.content[0].text;
}

// OpenAI Compatible API
async function callOpenAI(text) {
  const response = await fetch(`${process.env.OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text },
      ],
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Config endpoints
app.get('/api/config', (req, res) => {
  res.json({
    apiMode: process.env.API_MODE || 'anthropic',
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
    hasOpenaiKey: !!process.env.OPENAI_API_KEY,
    openaiBaseUrl: process.env.OPENAI_BASE_URL || '',
    openaiModel: process.env.OPENAI_MODEL || '',
  });
});

app.post('/api/config', (req, res) => {
  try {
    const { apiMode, apiKey, openaiBaseUrl, openaiModel } = req.body;

    const envPath = path.join(__dirname, '.env');
    let envContent = '';

    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf-8');
    }

    function setEnv(key, value) {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (envContent.match(regex)) {
        envContent = envContent.replace(regex, `${key}=${value}`);
      } else {
        envContent += `\n${key}=${value}`;
      }
      process.env[key] = value;
    }

    setEnv('API_MODE', apiMode);

    if (apiMode === 'anthropic') {
      if (apiKey) {
        setEnv('ANTHROPIC_API_KEY', apiKey);
      }
    } else {
      if (apiKey) {
        setEnv('OPENAI_API_KEY', apiKey);
      }
      if (openaiBaseUrl) {
        setEnv('OPENAI_BASE_URL', openaiBaseUrl);
      }
      if (openaiModel) {
        setEnv('OPENAI_MODEL', openaiModel);
      }
    }

    fs.writeFileSync(envPath, envContent.trim() + '\n');

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API endpoint
app.post('/api/summarize', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: '请输入要总结的文本' });
    }

    const apiMode = process.env.API_MODE || 'anthropic';
    let result;

    if (apiMode === 'anthropic') {
      if (!process.env.ANTHROPIC_API_KEY) {
        return res.status(500).json({ error: '未配置 ANTHROPIC_API_KEY' });
      }
      result = await callAnthropic(text);
    } else if (apiMode === 'openai') {
      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ error: '未配置 OPENAI_API_KEY' });
      }
      result = await callOpenAI(text);
    } else {
      return res.status(500).json({ error: '无效的 API_MODE 配置' });
    }

    res.json({ result });
  } catch (error) {
    console.error('Summarize error:', error);
    res.status(500).json({ error: error.message || '总结失败，请重试' });
  }
});

app.listen(PORT, () => {
  console.log(`✨ 长文字要点总结工具已启动`);
  console.log(`   访问地址: http://localhost:${PORT}`);
});
