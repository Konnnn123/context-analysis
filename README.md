# 📝 长文字要点总结工具

纯前端的文本结构化提炼助手，将冗长文本自动转化为清晰的要点总结。

## ✨ 功能特点

- 🌐 纯前端，无需服务器
- 🤖 支持 DeepSeek / MiMo / 通义千问 / Moonshot / 智谱 / Claude / OpenAI
- 🌏 自动识别中英文，输出对应语言
- 📋 一键复制结果
- ⌨️ 支持 Ctrl+Enter 快捷键
- 💾 配置保存在浏览器本地

## 🚀 使用方式

### 在线使用

直接访问 https://contextanalysis.netlify.app

### 本地使用

直接打开 `public/index.html` 即可，无需安装任何依赖。

## 🔧 支持的服务商

| 服务商 | 说明 |
|--------|------|
| DeepSeek | `https://api.deepseek.com/v1` |
| MiMo (小米) | `https://api.xiaomi.com/v1` |
| 通义千问 | `https://dashscope.aliyuncs.com/compatible-mode/v1` |
| Moonshot (Kimi) | `https://api.moonshot.cn/v1` |
| 智谱 GLM | `https://open.bigmodel.cn/api/paas/v4` |
| Anthropic Claude | 官方 API |
| OpenAI | 官方 API |
| 自定义 | 兼容 OpenAI 格式的任意 API |

## 📁 项目结构

```
长文字要点总结工具/
├── public/
│   ├── index.html      # 前端页面
│   ├── style.css       # 样式文件
│   └── app.js          # 前端逻辑
├── README.md           # 说明文档
└── .gitignore
```

## 📝 License

MIT
