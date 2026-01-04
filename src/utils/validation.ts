import { z } from 'zod'
import { Card, CardType, Difficulty } from '@/types'

const CardContentSchema = z.object({
  question: z.string().max(500),
  answer: z.string().max(200),
  explanation: z.string().max(300),
  wrongFeedback: z.string().max(200).optional(),
  options: z.array(z.string()).optional(),
  timeLimit: z.number().optional(),
})

const CardSchema = z.object({
  id: z.string(),
  type: z.enum(['snippet', 'bug_hunter', 'refactor', 'syntax_speed']),
  language: z.string(),
  topic: z.string(),
  difficulty: z.enum(['easy', 'mixed', 'hard']),
  content: CardContentSchema,
  source: z.enum(['ai', 'bundled', 'community']),
  aiModel: z.string().optional(),
  createdAt: z.number(),
  status: z.enum(['new', 'learning', 'review', 'mastered']),
  masteryScore: z.number().min(0).max(100),
  nextReview: z.number().optional(),
  intervalDays: z.number().min(1),
  easeFactor: z.number().min(1.3).max(2.5),
  reviewCount: z.number().min(0),
  timesSeen: z.number().min(0),
  timesCorrect: z.number().min(0),
  timesWrong: z.number().min(0),
  avgResponseTime: z.number().optional(),
})

export function validateCard(data: unknown): Card | null {
  const result = CardSchema.safeParse(data)

  if (!result.success) {
    console.warn('Invalid card schema:', result.error.issues)
    return null
  }

  return result.data as Card
}

export function validateCardBatch(cards: unknown[]): Card[] {
  return cards.map(validateCard).filter((card): card is Card => card !== null)
}

export function isValidLanguage(language: string): boolean {
  const supportedLanguages = ['javascript', 'typescript', 'python', 'go', 'rust']
  return supportedLanguages.includes(language.toLowerCase())
}

export function isValidDifficulty(difficulty: string): difficulty is Difficulty {
  return ['easy', 'mixed', 'hard'].includes(difficulty)
}

export function isValidCardType(type: string): type is CardType {
  return ['snippet', 'bug_hunter', 'refactor', 'syntax_speed'].includes(type)
}
