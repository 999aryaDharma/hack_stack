import { Difficulty } from './card'

export type SessionMode = 'arcade' | 'review' | 'daily' | 'dungeon'

export interface Loadout {
  language: string
  topics: string[]
  difficulty: Difficulty
  sessionLength: number
}

export interface SessionStats {
  correct: number
  wrong: number
  skipped: number
  startTime: number
}

export interface SessionSummary {
  id: string
  mode: SessionMode
  loadout: Loadout
  cardsTotal: number
  cardsCorrect: number
  cardsWrong: number
  cardsSkipped: number
  maxCombo: number
  xpEarned: number
  startedAt: number
  endedAt: number
  durationMs: number
  accuracy: number
}

export interface SessionResult {
  correct: boolean
  xpEarned: number
  comboCount: number
  responseTimeMs: number
}
