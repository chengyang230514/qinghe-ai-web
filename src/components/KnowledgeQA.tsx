import { useEffect, useRef, useState } from 'react'
import {
  createStudyAnswer,
  listen,
  ragSearch,
  speak,
  streamText
} from '../lib/ai'
import type { ChatMessage, SearchResult } from '../lib/types'
import { Icon } from './Icon'

const starterPrompts = [
  '什么是 RAG？',
  '动态规划怎么入门？',
  'HTTP 和 HTTPS 有什么区别？',
  'Vite 为什么启动这么快？'
]

export function KnowledgeQA() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: '你好，我是「智航知识库」。我会先在本地知识库中检索可信资料，再生成带来源的答案。你可以问我算法、网络、前端或 AI 相关问题。'
    }
  ])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [listening, setListening] = useState(false)
  const [sources, setSources] = useState<SearchResult[]>([])
  const abortRef = useRef<AbortController | null>(null)
  const stopListenRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      stopListenRef.current?.()
    }
  }, [])

  const submitQuestion = async (question?: string) => {
    const trimmed = (question ?? input).trim()
    if (!trimmed || streaming) return

    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }])
    setStreaming(true)
    setSources([])

    const results = ragSearch(trimmed, 3)
    const answer = createStudyAnswer(trimmed, results)

    setSources(results)

    const controller = new AbortController()
    abortRef.current = controller

    setMessages((prev) => [...prev, { role: 'assistant', text: '' }])

    await streamText(answer, (chunk) => {
      setMessages((prev) => {
        const next = [...prev]
        const last = next[next.length - 1]
        if (last?.role === 'assistant') {
          next[next.length - 1] = {
            ...last,
            text: last.text + chunk
          }
        }
        return next
      })
    }, controller.signal)

    setStreaming(false)
    abortRef.current = null
  }

  const handleVoice = () => {
    if (listening) {
      stopListenRef.current?.()
      setListening(false)
      return
    }

    setListening(true)
    stopListenRef.current = listen(
      (text) => {
        setInput((prev) => (prev ? `${prev} ${text}` : text))
      },
      () => {
        setListening(false)
      }
    )
  }

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  return (
    <div className="page qa">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Local RAG Demo</span>
          <h1>知识库问答</h1>
          <p>
            这是一个可离线运行的检索增强生成演示。系统先进行关键词与标签检索，
            再把命中的知识片段作为上下文，生成可追溯的回答。
          </p>
        </div>
        <Icon name="book" size={34} className="page-icon" />
      </div>

      <div className="qa-layout">
        <section className="glass panel chat-panel">
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div className={`message-row ${message.role}`} key={`${message.role}-${index}`}>
                <div className="message-avatar">
                  <Icon name={message.role === 'user' ? 'user' : 'bot'} size={18} />
                </div>
                <div className="message-bubble">
                  {message.role === 'assistant' && streaming && index === messages.length - 1 ? (
                    <span className="typing-cursor" />
                  ) : null}
                  <p>{message.text}</p>
                  {message.role === 'assistant' && message.text && (
                    <button
                      className="bubble-action"
                      onClick={() => speak(message.text)}
                      title="朗读回答"
                    >
                      <Icon name="mic" size={14} />
                      朗读
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="chat-input-wrap">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  void submitQuestion()
                }
              }}
              placeholder="输入学习问题，Enter 发送，Shift + Enter 换行"
              rows={2}
            />
            <div className="chat-actions">
              <button
                className={`icon-btn ${listening ? 'active' : ''}`}
                onClick={handleVoice}
                title={listening ? '停止语音输入' : '语音输入'}
              >
                <Icon name="mic" size={19} />
              </button>
              <button
                className="icon-btn"
                onClick={stopSpeaking}
                title="停止朗读"
              >
                <Icon name="pause" size={19} />
              </button>
              <button
                className="btn primary send-btn"
                onClick={() => void submitQuestion()}
                disabled={streaming || !input.trim()}
              >
                <Icon name="send" size={18} />
                发送
              </button>
            </div>
          </div>
        </section>

        <aside className="qa-side">
          <section className="glass panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">试一试</span>
                <h2>推荐问题</h2>
              </div>
            </div>
            <div className="starter-list">
              {starterPrompts.map((prompt) => (
                <button key={prompt} onClick={() => void submitQuestion(prompt)}>
                  {prompt}
                  <Icon name="arrow" size={14} />
                </button>
              ))}
            </div>
          </section>

          <section className="glass panel source-panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">来源追溯</span>
                <h2>检索命中</h2>
              </div>
              <span className="source-count">{sources.length}</span>
            </div>
            {sources.length === 0 ? (
              <p className="panel-note">
                提出一个问题后，这里会展示检索到的知识条目与命中理由。
              </p>
            ) : (
              <div className="source-list">
                {sources.map((result, index) => (
                  <div className="source-item" key={result.doc.id}>
                    <span className="source-rank">0{index + 1}</span>
                    <div>
                      <strong>{result.doc.title}</strong>
                      <span>{result.doc.category}</span>
                      <small>{result.reason}</small>
                    </div>
                    <span className="score">
                      {Math.round(result.score * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
