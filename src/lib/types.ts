export type ViewId = 'dashboard' | 'planner' | 'qa' | 'mood' | 'about'

export type MoodLevel = '积极' | '平静' | '低落' | '焦虑'

export interface PlanInput {
  goal: string
  weeks: number
  dailyMinutes: number
  weakness: string
  focus: string
}

export interface WeeklyTask {
  week: number
  theme: string
  tasks: string[]
  checkpoint: string
}

export interface StudyPlan {
  summary: string
  weekly: WeeklyTask[]
  tips: string[]
}

export interface KnowledgeDoc {
  id: string
  category: string
  title: string
  content: string
  tags: string[]
}

export interface SearchResult {
  doc: KnowledgeDoc
  score: number
  reason: string
}

export interface MoodAnalysis {
  level: MoodLevel
  score: number
  keywords: string[]
  response: string
  actions: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}
