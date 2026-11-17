import { useEffect, useRef, useState } from 'react'
import { analyzeMood, listen, streamText } from '../lib/ai'
import type { MoodAnalysis, MoodLevel } from '../lib/types'
import { Icon } from './Icon'

interface MoodRecord {
  level: MoodLevel
  score: number
  text: string
  time: string
}

const moodMeta: Record<MoodLevel, { color: string; emoji: string; label: string }> = {
  积极: { color: 'green', emoji: '🌤', label: '状态积极' },
  平静: { color: 'blue', emoji: '🌿', label: '状态平静' },
  低落: { color: 'amber', emoji: '🌧', label: '有些低落' },
  焦虑: { color: 'rose', emoji: '⚡', label: '有些焦虑' }
}

export function MoodSpace() {
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const [analysis, setAnalysis] = useState<MoodAnalysis | null>(null)
  const [streamedResponse, setStreamedResponse] = useState('')
  const [running, setRunning] = useState(false)
  const [history, setHistory] = useState<MoodRecord[]>([])
  const abortRef = useRef<AbortController | null>(null)
  const stopListenRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('zhiHangMoodHistory')
      if (raw) {
        setHistory(JSON.parse(raw) as MoodRecord[])
      }
    } catch {
      setHistory([])
    }

    return () => {
      abortRef.current?.abort()
      stopListenRef.current?.()
    }
  }, [])

  const runAnalysis = async () => {
    const trimmed = text.trim()
    if (!trimmed || running) return

    setRunning(true)
    setStreamedResponse('')
    setAnalysis(null)

    const next = analyzeMood(trimmed)
    setAnalysis(next)

    const record: MoodRecord = {
      level: next.level,
      score: next.score,
      text: trimmed.slice(0, 60),
      time: new Date().toLocaleString('zh-CN', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const nextHistory = [record, ...history].slice(0, 7)
    setHistory(nextHistory)
    try {
      localStorage.setItem('zhiHangMoodHistory', JSON.stringify(nextHistory))
    } catch {
      // 忽略本地存储不可用的场景
    }

    const controller = new AbortController()
    abortRef.current = controller
    await streamText(next.response, setStreamedResponse, controller.signal)
    abortRef.current = null
    setRunning(false)
  }

  const handleVoice = () => {
    if (listening) {
      stopListenRef.current?.()
      setListening(false)
      return
    }

    setListening(true)
    stopListenRef.current = listen(
      (result) => {
        setText((prev) => (prev ? `${prev} ${result}` : result))
      },
      () => setListening(false)
    )
  }

  const meta = analysis ? moodMeta[analysis.level] : null

  return (
    <div className="page mood">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Privacy First</span>
          <h1>情绪树洞</h1>
          <p>
            把此刻的感受写下来或说出来。系统会在本地做情绪关键词分析，
            给出陪伴式反馈和最小可执行行动。所有内容默认只保存在你的浏览器中。
          </p>
        </div>
        <Icon name="heart" size={34} className="page-icon" />
      </div>

      <div className="mood-layout">
        <section className="glass panel mood-write">
          <div className="privacy-banner">
            <Icon name="lock" size={16} />
            情绪内容默认本地处理，不会上传。你可以在演示结束后清除浏览器数据。
          </div>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="比如：最近项目压力有点大，担心自己进度跟不上……"
            rows={8}
          />
          <div className="mood-actions">
            <button
              className={`btn ghost ${listening ? 'active' : ''}`}
              onClick={handleVoice}
            >
              <Icon name="mic" size={18} />
              {listening ? '停止录音' : '语音输入'}
            </button>
            <button
              className="btn primary"
              onClick={() => void runAnalysis()}
              disabled={running || !text.trim()}
            >
              {running ? (
                <>
                  <span className="spinner" />
                  正在理解
                </>
              ) : (
                <>
                  <Icon name="heart" size={18} />
                  理解我的情绪
                </>
              )}
            </button>
          </div>
        </section>

        <section className="glass panel mood-result">
          <div className="panel-head">
            <div>
              <span className="eyebrow">AI 反馈</span>
              <h2>此刻的状态</h2>
            </div>
          </div>

          {!analysis && !running && (
            <div className="empty-state compact">
              <div className="empty-icon">
                <Icon name="heart" size={28} />
              </div>
              <h3>树洞在等你</h3>
              <p>不需要写得很完整，几个关键词也足够开始。</p>
            </div>
          )}

          {analysis && meta && (
            <div className={`mood-output tone-${meta.color}`}>
              <div className="mood-score">
                <div
                  className="score-ring"
                  style={{
                    background: `conic-gradient(var(--accent-${meta.color}) ${analysis.score}%, rgba(255,255,255,.12) 0)`
                  }}
                >
                  <div className="score-inner">
                    <span>{meta.emoji}</span>
                    <strong>{analysis.score}</strong>
                  </div>
                </div>
                <div className="score-copy">
                  <span>{meta.label}</span>
                  <h3>{analysis.level}</h3>
                  {analysis.keywords.length > 0 && (
                    <small>识别到：{analysis.keywords.join('、')}</small>
                  )}
                </div>
              </div>

              <p className="streamed-response">
                {streamedResponse}
                {running && <span className="typing-cursor" />}
              </p>

              <div className="action-suggestions">
                <h4>现在可以做</h4>
                {analysis.actions.map((action) => (
                  <div className="action-item" key={action}>
                    <Icon name="check" size={15} />
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="mood-lower">
        <section className="glass panel breathing">
          <div className="panel-head">
            <div>
              <span className="eyebrow">快速调节</span>
              <h2>4-7-8 呼吸法</h2>
            </div>
            <Icon name="clock" className="panel-head-icon" />
          </div>
          <div className="breathing-guide">
            <div className="breath-step">
              <span className="breath-number">4</span>
              <p>用鼻子慢慢吸气</p>
            </div>
            <div className="breath-step">
              <span className="breath-number">7</span>
              <p>轻轻屏住呼吸</p>
            </div>
            <div className="breath-step">
              <span className="breath-number">8</span>
              <p>用嘴巴缓缓呼气</p>
            </div>
          </div>
        </section>

        <section className="glass panel history">
          <div className="panel-head">
            <div>
              <span className="eyebrow">最近记录</span>
              <h2>情绪趋势</h2>
            </div>
            <Icon name="trend" className="panel-head-icon" />
          </div>
          {history.length === 0 ? (
            <p className="panel-note">还没有记录。第一次分析后，这里会出现近 7 次状态。</p>
          ) : (
            <div className="history-list">
              {history.map((record, index) => (
                <div className="history-item" key={`${record.time}-${index}`}>
                  <span className="history-emoji">
                    {moodMeta[record.level].emoji}
                  </span>
                  <div>
                    <strong>{record.level}</strong>
                    <small>{record.text || '未填写内容'}</small>
                  </div>
                  <span className="history-score">{record.score}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
