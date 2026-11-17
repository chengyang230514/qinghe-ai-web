import { knowledgeBase } from '../data/knowledge'
import type { MoodAnalysis, PlanInput, SearchResult, StudyPlan } from './types'

const stopWords = new Set([
  '的', '了', '吗', '呢', '啊', '是', '我', '你', '他', '她', '它',
  '在', '有', '和', '与', '或', '一个', '什么', '怎么', '如何', '为什么',
  '请', '帮', '需要', '应该', '可以', '这个', '那个', '我们'
])

export function tokenize(text: string): string[] {
  const normalized = text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ' ')
  const latin = normalized.match(/[a-z0-9]+/g) ?? []
  const chinese = text.match(/[\u4e00-\u9fa5]/g) ?? []

  const chineseTokens: string[] = []
  for (let i = 0; i < chinese.length; i += 1) {
    const char = chinese[i]
    if (!stopWords.has(char) && char.length > 0) {
      chineseTokens.push(char)
    }
    if (i + 1 < chinese.length) {
      chineseTokens.push(chinese[i] + chinese[i + 1])
    }
  }

  return [...latin, ...chineseTokens].filter((token) => token.length > 0)
}

export function ragSearch(query: string, topK = 3): SearchResult[] {
  const queryTokens = tokenize(query)

  if (queryTokens.length === 0) {
    return []
  }

  const scored = knowledgeBase.map((doc) => {
    const titleTokens = tokenize(doc.title)
    const tagTokens = tokenize(doc.tags.join(' '))
    const contentTokens = tokenize(doc.content)

    let score = 0
    const matched: string[] = []

    for (const token of queryTokens) {
      if (titleTokens.includes(token)) {
        score += 4
        matched.push(token)
      } else if (tagTokens.includes(token)) {
        score += 3
        matched.push(token)
      } else if (contentTokens.includes(token)) {
        score += 1
      }
    }

    const uniqueMatches = [...new Set(matched)]
    const reason =
      uniqueMatches.length > 0
        ? `命中关键词：${uniqueMatches.join('、')}`
        : `与「${doc.category}」主题相关`

    return {
      doc,
      score: score / Math.max(1, queryTokens.length),
      reason
    }
  })

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}

const moodWords: Record<string, { level: MoodAnalysis['level']; weight: number }> = {
  开心: { level: '积极', weight: 2 },
  高兴: { level: '积极', weight: 2 },
  顺利: { level: '积极', weight: 2 },
  喜欢: { level: '积极', weight: 2 },
  期待: { level: '积极', weight: 2 },
  平静: { level: '平静', weight: 2 },
  放松: { level: '平静', weight: 2 },
  一般: { level: '平静', weight: 1 },
  累: { level: '低落', weight: 2 },
  难过: { level: '低落', weight: 3 },
  失落: { level: '低落', weight: 3 },
  孤独: { level: '低落', weight: 3 },
  压力: { level: '焦虑', weight: 2 },
  焦虑: { level: '焦虑', weight: 3 },
  担心: { level: '焦虑', weight: 3 },
  紧张: { level: '焦虑', weight: 3 },
  害怕: { level: '焦虑', weight: 3 }
}

export function analyzeMood(text: string): MoodAnalysis {
  const scores: Record<MoodAnalysis['level'], number> = {
    积极: 0,
    平静: 0,
    低落: 0,
    焦虑: 0
  }

  const keywords: string[] = []

  for (const [word, config] of Object.entries(moodWords)) {
    if (text.includes(word)) {
      scores[config.level] += config.weight
      keywords.push(word)
    }
  }

  const sorted = (Object.keys(scores) as MoodAnalysis['level'][]).sort(
    (a, b) => scores[b] - scores[a]
  )
  const level = scores[sorted[0]] > 0 ? sorted[0] : '平静'
  const total = Math.max(1, scores[level])
  const score = Math.min(96, Math.round(55 + total * 7 + text.length / 20))

  const responseMap: Record<MoodAnalysis['level'], string> = {
    积极: '能感受到你现在的状态不错。可以把这份能量转化成一件具体的小行动，比如完成一次复盘、整理笔记，或者给自己一个明确的阶段目标。',
    平静: '平静是一种很好的底层状态。它适合做一些需要深度思考的任务，也适合梳理近期的计划。先处理最重要的一件事，会更有掌控感。',
    低落: '听起来你有些疲惫或失落。先不要急着评判自己，允许情绪停留一会儿。可以尝试把最困扰你的那一件事写下来，再拆成一个五分钟就能开始的小动作。',
    焦虑: '你似乎正承受一些压力。焦虑通常来自“想同时解决很多问题”。我们先做一个减法：只保留今天最重要的一件事，然后设置一个 25 分钟的专注时段。'
  }

  const actionMap: Record<MoodAnalysis['level'], string[]> = {
    积极: ['记录今天最有成就感的三件事', '给未来的自己写一句鼓励', '趁状态好推进一项困难任务'],
    平静: ['做一次 10 分钟深度阅读', '把待办事项按优先级排序', '复盘本周进展并调整目标'],
    低落: ['做 5 分钟拉伸或散步', '给信任的朋友发一条消息', '用手机备忘录记录此刻感受'],
    焦虑: ['执行一个 25 分钟番茄钟', '只列出 3 件必须完成的事', '尝试 4-7-8 呼吸放松']
  }

  return {
    level,
    score,
    keywords,
    response: responseMap[level],
    actions: actionMap[level]
  }
}

export function buildStudyPlan(input: PlanInput): StudyPlan {
  const weeks = Math.max(1, Math.min(16, input.weeks))
  const dailyMinutes = Math.max(20, input.dailyMinutes)
  const focus = input.focus || '构建知识体系并完成阶段测验'
  const weakness = input.weakness || '基础知识巩固'

  const phases = [
    { name: '启动与诊断', weight: 0.12 },
    { name: '核心能力构建', weight: 0.28 },
    { name: '强化训练', weight: 0.28 },
    { name: '综合实战', weight: 0.22 },
    { name: '冲刺与复盘', weight: 0.1 }
  ]

  const weekly = Array.from({ length: weeks }, (_, index) => {
    const ratio = (index + 1) / weeks
    let phaseIndex = 0
    let accumulated = 0

    for (let i = 0; i < phases.length; i += 1) {
      accumulated += phases[i].weight
      if (ratio <= accumulated || i === phases.length - 1) {
        phaseIndex = i
        break
      }
    }

    const phase = phases[phaseIndex]
    const checkpoint =
      index === weeks - 1
        ? '完成最终模拟，输出复盘报告'
        : `完成${phase.name}阶段自测并记录薄弱点`

    return {
      week: index + 1,
      theme: `${phase.name}：${focus}`,
      tasks: [
        `每天投入 ${dailyMinutes} 分钟，优先补齐：${weakness}`,
        `整理本周错题和知识卡片，至少复盘 2 次`,
        `围绕「${focus}」完成 1 次小测验或输出总结`
      ],
      checkpoint
    }
  })

  return {
    summary: `你计划用 ${weeks} 周达成「${input.goal}」。整体策略是先用第 1 周诊断薄弱点，随后进入核心能力构建与强化训练，最后以综合实战和冲刺复盘收尾。建议每天稳定投入 ${dailyMinutes} 分钟，保持短周期反馈。`,
    weekly,
    tips: [
      '每周设置 1 个可检验的 checkpoint，避免只有学习时长而没有结果。',
      '把大目标拆成“周任务—日任务—25 分钟专注块”三层结构。',
      'AI 生成计划后，仍要根据真实完成情况滚动调整，保留 20% 弹性时间。',
      '每次复盘记录：完成了什么、卡在哪里、明天先做什么。'
    ]
  }
}

export async function streamText(
  fullText: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const chunks = fullText.match(/.{1,2}/gs) ?? [fullText]

  for (const chunk of chunks) {
    if (signal?.aborted) {
      return
    }
    onChunk(chunk)
    await new Promise((resolve) => window.setTimeout(resolve, 22))
  }
}

export function createStudyAnswer(query: string, results: SearchResult[]): string {
  if (results.length === 0) {
    return `这个问题暂时超出了内置知识库的范围。你可以换个关键词，例如“动态规划”“HTTP”“Vite”或“RAG”。在正式接入大模型后，我会结合更完整的资料库给出回答。`
  }

  const top = results[0].doc
  const more = results.length > 1 ? `同时，${results[1].doc.title}也值得参考。` : ''

  return `根据本地知识库检索，最相关的内容是「${top.title}」。${top.content}${more}\n\n我还可以继续帮你把知识点整理成复习卡片、生成自测题，或解释其中的关键概念。`
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，注意休息'
  if (hour < 11) return '早上好，今天也要稳步前进'
  if (hour < 14) return '中午好，记得适当休息'
  if (hour < 18) return '下午好，适合处理重点任务'
  return '晚上好，来一次今日复盘吧'
}

export function formatToday(): string {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }).format(new Date())
}

export function speak(text: string): void {
  if (!('speechSynthesis' in window)) {
    return
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'zh-CN'
  utterance.rate = 1
  window.speechSynthesis.speak(utterance)
}

export function listen(
  onResult: (text: string) => void,
  onEnd: () => void
): () => void {
  const SpeechRecognition =
    (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any })
      .SpeechRecognition ??
    (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any })
      .webkitSpeechRecognition

  if (!SpeechRecognition) {
    onEnd()
    return () => undefined
  }

  const recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN'
  recognition.interimResults = false
  recognition.maxAlternatives = 1
  recognition.onresult = (event: any) => {
    const text = event.results[0]?.[0]?.transcript ?? ''
    onResult(text)
  }
  recognition.onend = onEnd
  recognition.onerror = onEnd
  recognition.start()

  return () => recognition.stop()
}
