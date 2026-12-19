# 智航未来 · AI 大学生成长伙伴

这是一个面向“传智杯 AI Web 网页开发挑战赛”的前端演示项目，围绕 **学习规划、知识库问答、情绪支持** 三个真实校园场景，构建 AI Native Web 应用。

## 在线演示

- 在线演示：https://chengyang230514.github.io/qinghe-ai-web/
- 代码仓库（GitHub）：https://github.com/chengyang230514/qinghe-ai-web
- 代码仓库（Gitee）：https://gitee.com/chengyang230514/qinghe-ai-web

## 功能亮点

- 学习规划 Agent：目标拆解 → 阶段匹配 → 周计划生成 → 检查点输出
- 本地 RAG 问答：先检索知识库，再生成带来源与命中理由的回答
- 情绪树洞：本地关键词情绪分析、流式陪伴反馈、4-7-8 呼吸调节
- 多模态交互：浏览器语音输入、语音朗读
- 隐私优先：情绪与计划默认只保存在浏览器本地
- 可解释 AI：Agent 步骤可视化、检索来源展示、加载与空状态处理
- 响应式设计：PC / 移动端适配，深色 / 浅色主题

## 技术栈

- React 18
- TypeScript
- Vite 5
- 原生 CSS（CSS Variables + 响应式布局）
- Web Speech API
- LocalStorage 本地持久化

## 快速开始

```bash
cd chuanzhi-ai-web
npm install
npm run dev
```

或使用 pnpm：

```bash
pnpm install
pnpm dev
```

浏览器打开终端输出的地址，默认是 `http://localhost:5173`。

## 构建

```bash
npm run build
npm run preview
```

## 接入真实大模型

项目内置了可离线运行的模拟 AI，方便演示和评审。若要接入真实模型：

1. 复制 `.env.example` 为 `.env`
2. 填写 `VITE_AI_BASE_URL`、`VITE_AI_API_KEY`、`VITE_AI_MODEL`
3. 在 `src/lib/ai.ts` 中，把对应的模拟函数替换为 OpenAI 兼容的流式请求
4. 不要在公开仓库中提交 `.env` 或任何 API Key

### 环境变量模板

`.env.example` 内容如下：

```dotenv
VITE_AI_BASE_URL=https://api.openai.com/v1
VITE_AI_API_KEY=
VITE_AI_MODEL=gpt-4o-mini
```

使用时复制为 `.env` 并填写密钥。`.env` 已被 `.gitignore` 忽略。

## 目录结构

```text
chuanzhi-ai-web/
├── docs/               # 技术文档、演示视频脚本、提交检查清单
├── output/pdf/         # 提交用 PDF 技术文档
├── public/
├── src/
│   ├── components/       # 页面与 UI 组件
│   ├── data/             # 本地知识库
│   ├── lib/              # AI 编排、检索、情绪分析等
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── tools/               # 技术文档 PDF 生成脚本
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 参赛信息

- 学校：郑州电子信息职业技术学院
- 队伍名称：清禾
- 团队成员：程阳、谢明微
- 指导老师：王静、朱亚敏
- 选题方向：AI 教育与学习平台 + AI 健康与生活服务

## 提交材料

- 技术文档 PDF：`output/pdf/智航未来-技术文档.pdf`
- 演示视频脚本：`docs/演示视频脚本.md`
- 提交检查清单：`docs/提交检查清单.md`
