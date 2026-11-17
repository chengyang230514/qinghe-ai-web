import { useEffect, useMemo, useState } from 'react'
import { formatToday, getGreeting } from '../lib/ai'
import type { ViewId } from '../lib/types'
import { Icon } from './Icon'

interface DashboardProps {
  onNavigate: (view: ViewId) => void
}

interface StoredPlan {
  goal: string
  weeks: number
  createdAt: string
}

const focusCards = [
  {
    title: '让学习计划可执行',
    text: '把“我要学好前端”拆成周任务、日任务和 25 分钟专注块。',
    icon: 'target' as const,
    view: 'planner' as ViewId,
    color: 'blue'
  },
  {
    title: '用知识库降低检索成本',
    text: '先在本地知识库中查找可信来源，再让 AI 生成答案。',
    icon: 'book' as const,
    view: 'qa' as ViewId,
    color: 'violet'
  },
  {
    title: '给情绪一个安全出口',
    text: '写下来、说出来，AI 会先理解状态，再给出可行动建议。',
    icon: 'heart' as const,
    view: 'mood' as ViewId,
    color: 'rose'
  }
]

export function Dashboard({ onNavigate }: DashboardProps) {
  const [plan, setPlan] = useState<StoredPlan | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('zhiHangPlan')
      if (raw) {
        setPlan(JSON.parse(raw) as StoredPlan)
      }
    } catch {
      setPlan(null)
    }
  }, [])

  const progress = useMemo(() => {
    if (!plan) return 0
    const start = new Date(plan.createdAt).getTime()
    const now = Date.now()
    const total = plan.weeks * 7 * 24 * 60 * 60 * 1000
    return Math.min(100, Math.round(((now - start) / total) * 100))
  }, [plan])

  return (
    <div className="page dashboard">
      <section className="hero glass">
        <div className="hero-copy">
          <span className="eyebrow">
            <Icon name="sparkle" size={15} />
            AI Native 学习伙伴
          </span>
          <h1>{getGreeting()}</h1>
          <p>
            {formatToday()}。这里是你的 AI 成长工作台：规划、问答、复盘和情绪支持，
            都集中在一个安静、可解释的界面里。
          </p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => onNavigate('planner')}>
              <Icon name="calendar" size={18} />
              生成学习计划
            </button>
            <button className="btn ghost" onClick={() => onNavigate('mood')}>
              <Icon name="heart" size={18} />
              去情绪树洞
            </button>
          </div>
        </div>
        <div className="hero-orb" aria-hidden="true">
          <span className="orb-ring" />
          <span className="orb-core">
            <Icon name="brain" size={52} />
          </span>
          <span className="orb-label">端云协同</span>
          <span className="orb-label second">可解释 AI</span>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          icon="target"
          label="当前计划进度"
          value={plan ? `${progress}%` : '未创建'}
          hint={plan ? `目标：${plan.goal}` : '创建一个学习计划开始追踪'}
          tone="blue"
        />
        <StatCard
          icon="book"
          label="本地知识条目"
          value="10"
          hint="覆盖算法、网络、前端、AI"
          tone="violet"
        />
        <StatCard
          icon="shield"
          label="隐私策略"
          value="本地优先"
          hint="情绪与计划默认保存在浏览器"
          tone="green"
        />
      </section>

      <div className="dashboard-columns">
        <section className="glass panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">AI 建议</span>
              <h2>今天先做这三件事</h2>
            </div>
            <Icon name="sparkle" className="panel-head-icon" />
          </div>
          <div className="focus-list">
            {focusCards.map((card, index) => (
              <button
                className={`focus-card tone-${card.color}`}
                key={card.title}
                onClick={() => onNavigate(card.view)}
              >
                <span className="focus-index">0{index + 1}</span>
                <span className="focus-icon">
                  <Icon name={card.icon} size={22} />
                </span>
                <span className="focus-copy">
                  <strong>{card.title}</strong>
                  <small>{card.text}</small>
                </span>
                <Icon name="arrow" size={18} className="focus-arrow" />
              </button>
            ))}
          </div>
        </section>

        <section className="glass panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">本周节奏</span>
              <h2>稳定比冲刺更重要</h2>
            </div>
            <Icon name="trend" className="panel-head-icon" />
          </div>
          <div className="week-chart" aria-label="每周学习投入示意">
            {[42, 58, 50, 76, 68, 88, 72].map((height, index) => (
              <div className="chart-column" key={index}>
                <span className="chart-value">{height}%</span>
                <span className="chart-bar" style={{ height: `${height}%` }} />
                <span className="chart-day">
                  {['一', '二', '三', '四', '五', '六', '日'][index]}
                </span>
              </div>
            ))}
          </div>
          <p className="panel-note">
            数据为演示样例。接入真实计划后，这里会展示你每天的任务完成率与专注时长。
          </p>
        </section>
      </div>
    </div>
  )
}

interface StatCardProps {
  icon: 'target' | 'book' | 'shield'
  label: string
  value: string
  hint: string
  tone: string
}

function StatCard({ icon, label, value, hint, tone }: StatCardProps) {
  return (
    <div className={`stat-card glass tone-${tone}`}>
      <div className="stat-icon">
        <Icon name={icon} size={22} />
      </div>
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{hint}</small>
      </div>
    </div>
  )
}
