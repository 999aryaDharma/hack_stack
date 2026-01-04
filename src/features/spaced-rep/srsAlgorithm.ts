import { SRS_CONFIG } from '@/constants/config'

export interface SRSState {
  interval: number
  easeFactor: number
  repetitions: number
}

export interface SRSResult {
  interval: number
  easeFactor: number
  repetitions: number
  nextReview: number
}

export function calculateNextReview(state: SRSState, quality: number): SRSResult {
  if (quality < 0 || quality > 5) {
    throw new Error('Quality must be between 0 and 5')
  }

  let { interval, easeFactor, repetitions } = state

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  easeFactor = Math.max(SRS_CONFIG.MIN_EASE_FACTOR, easeFactor)
  easeFactor = Math.min(SRS_CONFIG.MAX_EASE_FACTOR, easeFactor)

  if (quality < 3) {
    interval = SRS_CONFIG.INITIAL_INTERVAL
    repetitions = 0
  } else {
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetitions++
  }

  const nextReview = getNextReviewDate(interval)

  return {
    interval,
    easeFactor,
    repetitions,
    nextReview,
  }
}

export function getNextReviewDate(intervalDays: number): number {
  const now = Date.now()
  const millisecondsPerDay = 24 * 60 * 60 * 1000
  return now + intervalDays * millisecondsPerDay
}

export function getQualityFromResponse(
  correct: boolean,
  responseTimeMs: number,
  averageTimeMs: number
): number {
  if (!correct) {
    return 0
  }

  if (responseTimeMs <= averageTimeMs * 0.5) {
    return 5
  } else if (responseTimeMs <= averageTimeMs * 0.75) {
    return 4
  } else if (responseTimeMs <= averageTimeMs) {
    return 3
  } else if (responseTimeMs <= averageTimeMs * 1.5) {
    return 2
  } else {
    return 1
  }
}

export function isCardDueForReview(nextReview: number | undefined): boolean {
  if (!nextReview) {
    return true
  }
  return Date.now() >= nextReview
}

export function getCardStatus(
  repetitions: number,
  masteryScore: number
): 'new' | 'learning' | 'review' | 'mastered' {
  if (repetitions === 0) {
    return 'new'
  }
  if (repetitions >= SRS_CONFIG.GRADUATION_THRESHOLD && masteryScore >= 80) {
    return 'mastered'
  }
  if (repetitions >= 2) {
    return 'review'
  }
  return 'learning'
}

export function calculateMasteryScore(
  timesCorrect: number,
  timesWrong: number,
  repetitions: number
): number {
  if (timesCorrect + timesWrong === 0) {
    return 0
  }

  const accuracy = (timesCorrect / (timesCorrect + timesWrong)) * 100
  const repetitionBonus = Math.min(repetitions * 5, 20)

  return Math.min(Math.floor(accuracy + repetitionBonus), 100)
}
