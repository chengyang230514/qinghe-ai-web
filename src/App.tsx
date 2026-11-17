import { useEffect, useState } from 'react'
import { About } from './components/About'
import { Dashboard } from './components/Dashboard'
import { Icon } from './components/Icon'
import { KnowledgeQA } from './components/KnowledgeQA'
import { MoodSpace } from './components/MoodSpace'
import { Planner } from './components/Planner'
import type { ViewId } from './lib/types'

const navItems: { id: ViewId; label: string; icon: 'home' | 'calendar' | 'book' | 'heart' | 'info' }[] = [
  { id: 'dashboard', label: '总览', icon: 'home' },
  { id: 'planner', label: '学习规划', icon: 'calendar' },
  { id: 'qa', label: '知识问答', icon: 'book' },
  { id: 'mood', label: '情绪树洞', icon: 'heart' },
  { id: 'about', label: '关于作品', icon: 'info' }
]

export default function App() {
  const [view, setView] = useState<ViewId>('dashboard')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    const saved = localStorage.getItem('zhiHangTheme')
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('zhiHangTheme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button
          className="brand"
          onClick={() => setView('dashboard')}
          aria-label="回到总览"
        >
          <span className="brand-mark">
            <Icon name="sparkle" size={18} />
          </span>
          <span className="brand-copy">
            <strong>智航未来</strong>
            <small>AI 大学生成长伙伴</small>
          </span>
        </button>

        <nav className="desktop-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? 'active' : ''}
              onClick={() => setView(item.id)}
            >
              <Icon name={item.icon} size={17} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="topbar-actions">
          <button className="icon-btn theme-toggle" onClick={toggleTheme} title="切换深浅色">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
          </button>
          <span className="online-pill">
            <span className="online-dot" />
            本地演示
          </span>
        </div>
      </header>

      <main className="main-content">
        {view === 'dashboard' && <Dashboard onNavigate={setView} />}
        {view === 'planner' && <Planner />}
        {view === 'qa' && <KnowledgeQA />}
        {view === 'mood' && <MoodSpace />}
        {view === 'about' && <About />}
      </main>

      <nav className="mobile-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={view === item.id ? 'active' : ''}
            onClick={() => setView(item.id)}
          >
            <Icon name={item.icon} size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
