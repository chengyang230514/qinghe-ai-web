import { Icon } from './Icon'

const features = [
  {
    icon: 'brain' as const,
    title: 'Agent 工作流',
    text: '学习规划模块模拟“目标拆解—阶段匹配—计划生成—输出建议”的多步智能体流程。'
  },
  {
    icon: 'book' as const,
    title: '本地 RAG 检索',
    text: '先对知识库做关键词与标签检索，再把命中的来源片段注入回答，形成可追溯的生成结果。'
  },
  {
    icon: 'mic' as const,
    title: '多模态交互',
    text: '支持浏览器语音输入与语音朗读，降低输入负担，让 AI 交互更接近自然对话。'
  },
  {
    icon: 'shield' as const,
    title: '隐私与兜底',
    text: '情绪内容默认本地处理，AI 输出带状态反馈、来源解释和优雅的空状态与错误边界。'
  },
  {
    icon: 'trend' as const,
    title: '可视化反馈',
    text: '用进度、趋势、状态环和步骤动画让 AI 的思考过程可见，而不是只给出一个黑盒结果。'
  },
  {
    icon: 'target' as const,
    title: '可执行结果',
    text: '计划可导出 Markdown 与 JSON，情绪反馈会给出最小行动建议，帮助用户把 AI 建议落地。'
  }
]

const architecture = [
  { label: 'UI 层', detail: 'React 18 + TypeScript + Vite', tone: 'blue' },
  { label: '状态层', detail: 'React Hooks + LocalStorage', tone: 'violet' },
  { label: 'AI 编排层', detail: '检索、分析、流式输出、Agent 步骤', tone: 'green' },
  { label: '数据层', detail: '本地知识库 + 浏览器端持久化', tone: 'amber' }
]

const topicFocus = [
  {
    title: 'AI 教育与学习平台',
    text: 'AI 学习规划 Agent、本地 RAG 知识库问答、个性化学习任务与阶段检查点。'
  },
  {
    title: 'AI 健康与生活服务',
    text: '情绪树洞、情绪状态分析、陪伴式反馈、4-7-8 呼吸调节与语音交互。'
  }
]

export function About() {
  return (
    <div className="page about">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Project Intro</span>
          <h1>智航未来</h1>
          <p>
            AI 大学生成长伙伴。围绕“学习规划、知识问答、情绪支持”三个真实场景，
            构建一个 AI Native 的 Web 前端应用。
          </p>
        </div>
        <Icon name="info" size={34} className="page-icon" />
      </div>

      <section className="about-hero glass">
        <div className="about-title">
          <span className="logo-mark">
            <Icon name="sparkle" size={24} />
          </span>
          <div>
            <h2>让 AI 不是工具，而是可解释的成长伙伴</h2>
            <p>
              作品以“可解释 AI + 本地优先隐私 + 可执行结果”为核心设计原则，
              尝试把大模型能力转化为稳定、可信、有人味的校园成长体验。
            </p>
          </div>
        </div>
        <div className="about-metrics">
          <div>
            <strong>3</strong>
            <span>核心场景</span>
          </div>
          <div>
            <strong>10</strong>
            <span>知识条目</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>前端演示</span>
          </div>
        </div>
      </section>

      <section className="glass panel topic-panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Competition Direction</span>
            <h2>赛题选题方向</h2>
          </div>
          <Icon name="target" className="panel-head-icon" />
        </div>
        <div className="topic-grid">
          {topicFocus.map((topic, index) => (
            <div className="topic-card" key={topic.title}>
              <span className="topic-index">0{index + 1}</span>
              <div>
                <h3>{topic.title}</h3>
                <p>{topic.text}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="panel-note">
          作品将两个方向融合为“AI 大学生成长伙伴”：既提供自适应学习规划与知识问答，
          也提供轻量、隐私优先的情绪支持，体现 AI 能力的深度整合而非单一接口调用。
        </p>
      </section>

      <section className="feature-grid">
        {features.map((feature) => (
          <article className="glass panel feature-card" key={feature.title}>
            <span className="feature-icon">
              <Icon name={feature.icon} size={22} />
            </span>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </section>

      <section className="glass panel architecture-panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Architecture</span>
            <h2>技术架构</h2>
          </div>
        </div>
        <div className="architecture-flow">
          {architecture.map((item, index) => (
            <div className={`arch-node tone-${item.tone}`} key={item.label}>
              <span className="arch-index">0{index + 1}</span>
              <strong>{item.label}</strong>
              <small>{item.detail}</small>
            </div>
          ))}
        </div>
        <p className="panel-note">
          当前版本为可离线运行的前端演示，不依赖外部服务。接入真实大模型时，只需在{' '}
          <code>src/lib/ai.ts</code> 中替换模拟调用为 OpenAI 兼容的流式 API，
          并在 <code>.env</code> 中配置密钥即可。
        </p>
      </section>

      <section className="glass panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Team</span>
            <h2>参赛信息</h2>
          </div>
        </div>
        <div className="team-grid">
          <div className="team-card">
            <span className="team-label">
              <Icon name="sparkle" size={15} />
              队伍名称
            </span>
            <strong>清禾</strong>
          </div>
          <div className="team-card">
            <span className="team-label">
              <Icon name="info" size={15} />
              学校
            </span>
            <strong>郑州电子信息职业技术学院</strong>
          </div>
          <div className="team-card">
            <span className="team-label">
              <Icon name="user" size={15} />
              团队成员
            </span>
            <strong>程阳、谢明微</strong>
          </div>
          <div className="team-card">
            <span className="team-label">
              <Icon name="book" size={15} />
              指导老师
            </span>
            <strong>王静、朱亚敏</strong>
          </div>
        </div>
      </section>
    </div>
  )
}
