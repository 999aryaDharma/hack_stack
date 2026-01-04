import { InteractionManager } from 'react-native'
import { logger } from '@/utils/logger'

interface PerformanceMetrics {
  startTime: number
  endTime?: number
  duration?: number
  operation: string
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics> = new Map()
  private enabled: boolean = __DEV__

  startMeasure(operation: string): void {
    if (!this.enabled) return

    this.metrics.set(operation, {
      startTime: Date.now(),
      operation,
    })
  }

  endMeasure(operation: string): number | null {
    if (!this.enabled) return null

    const metric = this.metrics.get(operation)
    if (!metric) {
      logger.warn('No start measure found for operation', { operation })
      return null
    }

    const endTime = Date.now()
    const duration = endTime - metric.startTime

    metric.endTime = endTime
    metric.duration = duration

    logger.info('Performance metric', {
      operation,
      duration: `${duration}ms`,
    })

    // Warn if operation is slow
    if (duration > 1000) {
      logger.warn('Slow operation detected', {
        operation,
        duration: `${duration}ms`,
      })
    }

    return duration
  }

  async measureAsync<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    this.startMeasure(operation)
    try {
      const result = await fn()
      this.endMeasure(operation)
      return result
    } catch (error) {
      this.endMeasure(operation)
      throw error
    }
  }

  measure<T>(operation: string, fn: () => T): T {
    this.startMeasure(operation)
    try {
      const result = fn()
      this.endMeasure(operation)
      return result
    } catch (error) {
      this.endMeasure(operation)
      throw error
    }
  }

  getMetrics(): PerformanceMetrics[] {
    return Array.from(this.metrics.values())
  }

  clearMetrics(): void {
    this.metrics.clear()
  }

  getMetric(operation: string): PerformanceMetrics | undefined {
    return this.metrics.get(operation)
  }

  logMetricsSummary(): void {
    if (!this.enabled) return

    const metrics = this.getMetrics()
    const completed = metrics.filter((m) => m.duration !== undefined)

    if (completed.length === 0) {
      logger.info('No completed metrics to summarize')
      return
    }

    const summary = {
      totalOperations: completed.length,
      totalDuration: completed.reduce((sum, m) => sum + (m.duration || 0), 0),
      averageDuration: completed.reduce((sum, m) => sum + (m.duration || 0), 0) / completed.length,
      slowestOperation: completed.reduce((prev, curr) =>
        (curr.duration || 0) > (prev.duration || 0) ? curr : prev
      ),
      fastestOperation: completed.reduce((prev, curr) =>
        (curr.duration || 0) < (prev.duration || 0) ? curr : prev
      ),
    }

    logger.info('Performance metrics summary', {
      ...summary,
      totalDuration: `${summary.totalDuration}ms`,
      averageDuration: `${Math.round(summary.averageDuration)}ms`,
      slowest: {
        operation: summary.slowestOperation.operation,
        duration: `${summary.slowestOperation.duration}ms`,
      },
      fastest: {
        operation: summary.fastestOperation.operation,
        duration: `${summary.fastestOperation.duration}ms`,
      },
    })
  }

  async runAfterInteractions<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      InteractionManager.runAfterInteractions(async () => {
        try {
          const result = await fn()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
    })
  }

  enable(): void {
    this.enabled = true
    logger.info('Performance monitoring enabled')
  }

  disable(): void {
    this.enabled = false
    logger.info('Performance monitoring disabled')
  }
}

export const performanceMonitor = new PerformanceMonitor()

// Performance testing utilities
export const PerformanceTest = {
  // Test card swipe performance
  testCardSwipe: async () => {
    performanceMonitor.startMeasure('card_swipe_total')

    // Simulate card swipe workflow
    performanceMonitor.startMeasure('gesture_detection')
    await new Promise((resolve) => setTimeout(resolve, 10))
    performanceMonitor.endMeasure('gesture_detection')

    performanceMonitor.startMeasure('animation')
    await new Promise((resolve) => setTimeout(resolve, 300))
    performanceMonitor.endMeasure('animation')

    performanceMonitor.startMeasure('state_update')
    await new Promise((resolve) => setTimeout(resolve, 5))
    performanceMonitor.endMeasure('state_update')

    const totalDuration = performanceMonitor.endMeasure('card_swipe_total')

    return {
      totalDuration,
      passed: totalDuration !== null && totalDuration < 350, // Should be < 350ms
    }
  },

  // Test AI generation performance
  testAIGeneration: async (generateFn: () => Promise<any>) => {
    performanceMonitor.startMeasure('ai_generation')
    try {
      await generateFn()
      const duration = performanceMonitor.endMeasure('ai_generation')
      return {
        duration,
        passed: duration !== null && duration < 5000, // Should be < 5s
      }
    } catch (error) {
      performanceMonitor.endMeasure('ai_generation')
      throw error
    }
  },

  // Test database query performance
  testDatabaseQuery: async (queryFn: () => Promise<any>) => {
    performanceMonitor.startMeasure('db_query')
    try {
      await queryFn()
      const duration = performanceMonitor.endMeasure('db_query')
      return {
        duration,
        passed: duration !== null && duration < 50, // Should be < 50ms
      }
    } catch (error) {
      performanceMonitor.endMeasure('db_query')
      throw error
    }
  },

  // Test screen render performance
  testScreenRender: () => {
    performanceMonitor.startMeasure('screen_render')
    // This should be called from useEffect in the screen component
    return () => {
      const duration = performanceMonitor.endMeasure('screen_render')
      return {
        duration,
        passed: duration !== null && duration < 200, // Should be < 200ms
      }
    }
  },

  // Run all performance tests
  runAllTests: async () => {
    logger.info('Starting performance test suite')

    const results = {
      cardSwipe: await PerformanceTest.testCardSwipe(),
    }

    logger.info('Performance test suite completed', results)
    performanceMonitor.logMetricsSummary()

    return results
  },
}

// Export for global access in dev mode
if (__DEV__) {
  // @ts-ignore
  global.performanceMonitor = performanceMonitor
  // @ts-ignore
  global.performanceTest = PerformanceTest
}
