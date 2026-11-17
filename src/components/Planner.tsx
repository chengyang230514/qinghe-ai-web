import { useEffect, useMemo, useState } from 'react'
import { buildStudyPlan } from '../lib/ai'
import type { PlanInput, StudyPlan } from '../lib/types'
import { Icon } from './Icon'

const initialForm: PlanInput = {
  goal: '系统提升前端工程能力并完成一个 AI Web 作品',
  weeks: 6,
  dailyMinutes: 90,
  weakness: '算法思维与项目架构',
  focus: 'React + TypeScript + AI 接口集成'
}

const agentSteps = [
  '正在理解目标并拆解约束条件',
  '正在匹配学习阶段与任务强度',
  '正在生成周计划与阶段检查点',
  '正在输出可执行的学习建议'
]

export function Planner() {
  const [form, setForm] = useState<PlanInput>(initialForm)
  const [plan, setPlan] = useState<StudyPlan | null>(null)
  const [running, setRunning] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [activeWeek, setActiveWeek] = useState(0)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('zhiHangPlanDetail')
      if (raw) {
        setPlan(JSON.parse(raw) as StudyPlan)
      }
    } catch {
      setPlan(null)
    }
  }, [])

  const currentStep = useMemo(() => agentSteps[stepIndex], [stepIndex])

  const updateField = (key: keyof PlanInput, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleGenerate = async () => {
    if (!form.goal.trim()) {
      return
    }

    setRunning(true)
    setPlan(null)
    setStepIndex(0)

    for (let i = 0; i < agentSteps.length; i += 1) {
      setStepIndex(i)
      await new Promise((resolve) => window.setTimeout(resolve, 520))
    }

    const nextPlan = buildStudyPlan(form)
    setPlan(nextPlan)
    setActiveWeek(0)
    setRunning(false)

    try {
      localStorage.setItem(
        'zhiHangPlan',
        JSON.stringify({
          goal: form.goal,
          weeks: form.weeks,
          createdAt: new Date().toISOString()
        })
      )
      localStorage.setItem('zhiHangPlanDetail', JSON.stringify(nextPlan))
    } catch {
      // 隐私模式或无痕窗口可能禁用本地存储，忽略即可
    }
  }

  const exportMarkdown = () => {
    if (!plan) return
    const lines = [
      `# 智航未来学习计划`,
      ``,
      `> ${plan.summary}`,
      ``,
      ...plan.weekly.map(
        (week) =>
          `## 第 ${week.week} 周：${week.theme}\n\n${week.tasks
            .map((task) => `- ${task}`)
            .join('\n')}\n\n**检查点：** ${week.checkpoint}\n`
      ),
      `## 执行建议`,
      ...plan.tips.map((tip) => `- ${tip}`)
    ]
    downloadText(lines.join('\n'), '智航未来学习计划.md', 'text/markdown')
  }

  const exportJson = () => {
    if (!plan) return
    downloadText(
      JSON.stringify({ ...plan, input: form }, null, 2),
      '智航未来学习计划.json',
      'application/json'
    )
  }

  return (
    <div className="page planner">
      <div className="page-heading">
        <div>
          <span className="eyebrow">AI Agent 工作流</span>
          <h1>学习规划智能体</h1>
          <p>
            输入目标、时间和薄弱项。系统会像一个小型 Agent 一样先拆解目标，
            再生成周计划、阶段检查点和执行建议。
          </p>
        </div>
        <Icon name="calendar" size={34} className="page-icon" />
      </div>

      <div className="planner-layout">
        <section className="glass panel form-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Step 1</span>
              <h2>告诉 AI 你的目标</h2>
            </div>
          </div>

          <label className="field">
            <span>学习目标</span>
            <textarea
              value={form.goal}
              onChange={(event) => updateField('goal', event.target.value)}
              placeholder="例如：三个月内通过前端实习面试"
              rows={3}
            />
          </label>

          <div className="field-grid">
            <label className="field">
              <span>计划周期</span>
              <div className="number-input">
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={form.weeks}
                  onChange={(event) => updateField('weeks', Number(event.target.value))}
                />
                <em>周</em>
              </div>
            </label>
            <label className="field">
              <span>每日投入</span>
              <div className="number-input">
                <input
                  type="number"
                  min={20}
                  max={600}
                  step={10}
                  value={form.dailyMinutes}
                  onChange={(event) =>
                    updateField('dailyMinutes', Number(event.target.value))
                  }
                />
                <em>分钟</em>
              </div>
            </label>
          </div>

          <label className="field">
            <span>薄弱环节</span>
            <input
              value={form.weakness}
              onChange={(event) => updateField('weakness', event.target.value)}
              placeholder="如：动态规划、网络基础、项目架构"
            />
          </label>

          <label className="field">
            <span>本期重点</span>
            <input
              value={form.focus}
              onChange={(event) => updateField('focus', event.target.value)}
              placeholder="如：React + TypeScript + RAG"
            />
          </label>

          <button
            className="btn primary full"
            onClick={handleGenerate}
            disabled={running || !form.goal.trim()}
          >
            {running ? (
              <>
                <span className="spinner" />
                智能体正在规划
              </>
            ) : (
              <>
                <Icon name="sparkle" size={18} />
                生成学习计划
              </>
            )}
          </button>
        </section>

        <section className="glass panel result-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Step 2</span>
              <h2>AI 输出与执行</h2>
            </div>
            {plan && (
              <div className="panel-actions">
                <button className="btn ghost small" onClick={exportMarkdown}>
                  <Icon name="download" size={16} />
                  MD
                </button>
                <button className="btn ghost small" onClick={exportJson}>
                  <Icon name="download" size={16} />
                  JSON
                </button>
              </div>
            )}
          </div>

          {running && (
            <div className="agent-running">
              <div className="agent-orb">
                <Icon name="brain" size={34} />
              </div>
              <div className="agent-step-list">
                {agentSteps.map((step, index) => (
                  <div
                    className={`agent-step ${index < stepIndex ? 'done' : ''} ${
                      index === stepIndex ? 'active' : ''
                    }`}
                    key={step}
                  >
                    <span className="step-dot">
                      {index < stepIndex ? (
                        <Icon name="check" size={12} />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
              <p className="agent-current">{currentStep}…</p>
            </div>
          )}

          {!running && !plan && (
            <div className="empty-state">
              <div className="empty-icon">
                <Icon name="calendar" size={30} />
              </div>
              <h3>等待生成计划</h3>
              <p>填写左侧表单后点击“生成学习计划”，这里会出现可执行的结果。</p>
            </div>
          )}

          {!running && plan && (
            <div className="plan-result">
              <div className="plan-summary">
                <Icon name="sparkle" size={18} />
                <p>{plan.summary}</p>
              </div>

              <div className="week-tabs">
                {plan.weekly.map((week) => (
                  <button
                    key={week.week}
                    className={activeWeek === week.week - 1 ? 'active' : ''}
                    onClick={() => setActiveWeek(week.week - 1)}
                  >
                    第{week.week}周
                  </button>
                ))}
              </div>

              <div className="week-detail">
                <span className="week-badge">
                  第 {plan.weekly[activeWeek].week} 周
                </span>
                <h3>{plan.weekly[activeWeek].theme}</h3>
                <ul className="task-list">
                  {plan.weekly[activeWeek].tasks.map((task) => (
                    <li key={task}>
                      <Icon name="check" size={16} />
                      {task}
                    </li>
                  ))}
                </ul>
                <div className="checkpoint">
                  <Icon name="target" size={17} />
                  <span>
                    <strong>检查点</strong>
                    {plan.weekly[activeWeek].checkpoint}
                  </span>
                </div>
              </div>

              <div className="tips">
                <h4>执行建议</h4>
                {plan.tips.map((tip) => (
                  <div className="tip" key={tip}>
                    <Icon name="arrow" size={14} />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function downloadText(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
