export type CardType = 'snippet' | 'bug_hunter' | 'refactor' | 'syntax_speed'

export type Difficulty = 'easy' | 'mixed' | 'hard'

export type CardStatus = 'new' | 'learning' | 'review' | 'mastered'

export type CardSource = 'ai' | 'bundled' | 'community'

export interface CardContent {
  question: string
  answer: string
  explanation: string
  wrongFeedback?: string
  options?: string[]
  timeLimit?: number
}

export interface Card {
  id: string
  type: CardType
  language: string
  topic: string
  difficulty: Difficulty
  content: CardContent
  source: CardSource
  aiModel?: string
  createdAt: number
  status: CardStatus
  masteryScore: number
  nextReview?: number
  intervalDays: number
  easeFactor: number
  reviewCount: number
  timesSeen: number
  timesCorrect: number
  timesWrong: number
  avgResponseTime?: number
}

export interface GenerateRequest {
  language: string
  topics: string[]
  difficulty: Difficulty
  count: number
  previousTopics: string[]
}

export interface GenerateResponse {
  cards: Card[]
  cached: boolean
}
