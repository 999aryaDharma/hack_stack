import { Card, CardType } from '@/types'
import { generateId } from '@/utils/hash'

/**
 * Test utilities for creating mock data and testing
 */

// Mock Card Generator
export const createMockCard = (overrides?: Partial<Card>): Card => {
  const defaultCard: Card = {
    id: generateId(),
    type: 'snippet',
    language: 'javascript',
    topic: 'arrays',
    difficulty: 'mixed',
    content: {
      question: 'const arr = [1, 2, 3];\narr.length = 0;\nconsole.log(arr);',
      answer: '[]',
      explanation: 'Setting length to 0 empties the array in JavaScript.',
      wrongFeedback: 'Arrays are mutable! Setting length affects the array.',
    },
    source: 'ai',
    aiModel: 'gemini-1.5-pro',
    createdAt: Date.now(),
    status: 'new',
    masteryScore: 0,
    intervalDays: 1,
    easeFactor: 2.5,
    reviewCount: 0,
    timesSeen: 0,
    timesCorrect: 0,
    timesWrong: 0,
  }

  return { ...defaultCard, ...overrides }
}

// Create multiple mock cards
export const createMockCards = (count: number, type?: CardType): Card[] => {
  return Array.from({ length: count }, (_, index) =>
    createMockCard({
      id: `mock_${index}`,
      type: type || 'snippet',
      topic: `topic_${index % 5}`,
    })
  )
}

// Mock card with different types
export const createSnippetCard = (): Card => {
  return createMockCard({
    type: 'snippet',
    content: {
      question: 'const x = { a: 1 };\nconst y = x;\ny.a = 2;\nconsole.log(x.a);',
      answer: '2',
      explanation: 'Objects are passed by reference in JavaScript.',
    },
  })
}

export const createBugHunterCard = (): Card => {
  return createMockCard({
    type: 'bug_hunter',
    content: {
      question: 'function add(a, b) {\n  return a + b\n}\nadd(1, "2")',
      answer: 'Line 2',
      explanation: 'Type coercion causes unexpected string concatenation.',
      options: ['Line 1', 'Line 2', 'Line 3', 'No bug'],
    },
  })
}

export const createRefactorCard = (): Card => {
  return createMockCard({
    type: 'refactor',
    content: {
      question: 'if (user.isActive === true) {\n  return true;\n} else {\n  return false;\n}',
      answer: 'false',
      explanation: 'Can be simplified to: return user.isActive',
    },
  })
}

// Performance testing utilities
export const measureExecutionTime = async <T>(
  fn: () => Promise<T>,
  label?: string
): Promise<{ result: T; duration: number }> => {
  const start = Date.now()
  const result = await fn()
  const duration = Date.now() - start

  if (label) {
    console.log(`[Performance] ${label}: ${duration}ms`)
  }

  return { result, duration }
}

// Test data validation
export const isValidCard = (card: any): card is Card => {
  return (
    typeof card.id === 'string' &&
    typeof card.type === 'string' &&
    typeof card.language === 'string' &&
    typeof card.topic === 'string' &&
    typeof card.difficulty === 'string' &&
    typeof card.content === 'object' &&
    typeof card.content.question === 'string' &&
    typeof card.content.answer === 'string'
  )
}

// Mock user data
export const createMockUserStats = () => ({
  totalSessions: 42,
  totalCardsSwiped: 856,
  totalCorrect: 742,
  totalWrong: 114,
  accuracy: 87,
  bestCombo: 23,
  currentStreak: 7,
  longestStreak: 14,
  averageSessionDuration: 4.5 * 60 * 1000, // 4.5 minutes
  topLanguages: [
    { language: 'javascript', cardsSwiped: 425, accuracy: 89, masteryLevel: 75 },
    { language: 'python', cardsSwiped: 321, accuracy: 85, masteryLevel: 68 },
    { language: 'typescript', cardsSwiped: 110, accuracy: 82, masteryLevel: 52 },
  ],
  topicMastery: [
    {
      topic: 'arrays',
      language: 'javascript',
      cardsSeen: 95,
      masteryPercentage: 85,
      lastPracticed: Date.now() - 1000 * 60 * 60 * 24,
    },
    {
      topic: 'closures',
      language: 'javascript',
      cardsSeen: 72,
      masteryPercentage: 78,
      lastPracticed: Date.now() - 1000 * 60 * 60 * 24 * 3,
    },
  ],
})

// Test assertions
export const TestAssert = {
  isPositive: (value: number, message?: string) => {
    if (value <= 0) {
      throw new Error(message || `Expected positive number, got ${value}`)
    }
  },

  isWithinRange: (value: number, min: number, max: number, message?: string) => {
    if (value < min || value > max) {
      throw new Error(message || `Expected value between ${min}-${max}, got ${value}`)
    }
  },

  isFastEnough: (duration: number, maxDuration: number, operation: string) => {
    if (duration > maxDuration) {
      throw new Error(`${operation} took ${duration}ms, expected < ${maxDuration}ms`)
    }
  },

  arrayHasLength: (arr: any[], expectedLength: number, message?: string) => {
    if (arr.length !== expectedLength) {
      throw new Error(message || `Expected array length ${expectedLength}, got ${arr.length}`)
    }
  },

  objectHasKeys: (obj: any, keys: string[], message?: string) => {
    const missingKeys = keys.filter((key) => !(key in obj))
    if (missingKeys.length > 0) {
      throw new Error(message || `Missing keys: ${missingKeys.join(', ')}`)
    }
  },
}

// Mock async delays (for testing loading states)
export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Simulate network latency
export const simulateNetworkDelay = async <T>(
  result: T,
  minDelay: number = 500,
  maxDelay: number = 1500
): Promise<T> => {
  const randomDelay = Math.random() * (maxDelay - minDelay) + minDelay
  await delay(randomDelay)
  return result
}

// Test suite runner
export class TestSuite {
  private tests: Array<{ name: string; fn: () => Promise<void> | void }> = []
  private results: Array<{ name: string; passed: boolean; error?: Error; duration?: number }> = []

  test(name: string, fn: () => Promise<void> | void): void {
    this.tests.push({ name, fn })
  }

  async run(): Promise<void> {
    console.log(`Running ${this.tests.length} tests...\n`)

    for (const test of this.tests) {
      const start = Date.now()
      try {
        await test.fn()
        const duration = Date.now() - start
        this.results.push({ name: test.name, passed: true, duration })
        console.log(`✅ ${test.name} (${duration}ms)`)
      } catch (error) {
        const duration = Date.now() - start
        this.results.push({
          name: test.name,
          passed: false,
          error: error as Error,
          duration,
        })
        console.log(`❌ ${test.name} (${duration}ms)`)
        console.error(`   Error: ${(error as Error).message}`)
      }
    }

    this.printSummary()
  }

  private printSummary(): void {
    const passed = this.results.filter((r) => r.passed).length
    const failed = this.results.filter((r) => !r.passed).length
    const totalDuration = this.results.reduce((sum, r) => sum + (r.duration || 0), 0)

    console.log('\n' + '='.repeat(50))
    console.log('Test Summary')
    console.log('='.repeat(50))
    console.log(`Total: ${this.results.length}`)
    console.log(`Passed: ${passed}`)
    console.log(`Failed: ${failed}`)
    console.log(`Duration: ${totalDuration}ms`)
    console.log('='.repeat(50) + '\n')
  }

  getResults() {
    return this.results
  }
}

// Export global test runner in dev mode
if (__DEV__) {
  // @ts-ignore
  global.testHelpers = {
    createMockCard,
    createMockCards,
    createSnippetCard,
    createBugHunterCard,
    createRefactorCard,
    measureExecutionTime,
    TestSuite,
    TestAssert,
  }
}
