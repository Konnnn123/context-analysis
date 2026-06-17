# 📝 长文字要点总结工具

基于 AI API 的文本结构化提炼助手，将冗长文本自动转化为清晰的要点总结。

## ✨ 功能特点

- 🌐 Web 界面，浏览器直接使用
- 🤖 支持 Claude / OpenAI 兼容 API
- 🌏 自动识别中英文，输出对应语言
- 📋 一键复制结果
- ⌨️ 支持 Ctrl+Enter 快捷键

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API

复制 `.env.example` 为 `.env`，填入你的 API Key：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
# 方式一：使用 Anthropic Claude（推荐）
API_MODE=anthropic
ANTHROPIC_API_KEY=sk-ant-xxxxx

# 方式二：使用 OpenAI 兼容 API（如 DeepSeek、通义千问等）
API_MODE=openai
OPENAI_API_KEY=sk-xxxxx
OPENAI_BASE_URL=https://api.deepseek.com/v1
OPENAI_MODEL=deepseek-chat
```

### 3. 启动服务

```bash
npm start
```

访问 http://localhost:3000 即可使用。

## 📁 项目结构

```
长文字要点总结工具/
├── server.js           # 后端服务
├── package.json        # 依赖配置
├── .env.example        # 环境变量示例
├── .env                # 环境变量（需自行创建）
├── README.md           # 说明文档
└── public/
    ├── index.html      # 前端页面
    ├── style.css       # 样式文件
    └── app.js          # 前端逻辑
```

## 🔧 配置说明

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `API_MODE` | API 模式：`anthropic` 或 `openai` | `anthropic` |
| `ANTHROPIC_API_KEY` | Claude API Key | - |
| `OPENAI_API_KEY` | OpenAI 兼容 API Key | - |
| `OPENAI_BASE_URL` | API 基础 URL | `https://api.openai.com/v1` |
| `OPENAI_MODEL` | 模型名称 | `gpt-4` |
| `PORT` | 服务端口 | `3000` |

## 📝 License

MIT
