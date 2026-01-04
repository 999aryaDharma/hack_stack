import { Card } from '@/types'
import { executeQuery } from '@/core/db/client'
import { calculateNextReview, calculateMasteryScore } from '@/features/spaced-rep/srsAlgorithm'
import { logger } from '@/utils/logger'

interface DungeonStats {
  totalCards: number
  dueToday: number
  overdue: number
  mastered: number
  byLanguage: Record<string, number>
  byTopic: Record<string, number>
}

export class DungeonService {
  async addToDungeon(card: Card): Promise<void> {
    try {
      const sql = `
        INSERT OR REPLACE INTO cards (
          id, type, language, topic, difficulty, content,
          source, ai_model, created_at, status,
          next_review, interval_days, ease_factor,
          review_count, times_seen, times_correct, times_wrong
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      const nextReview = Date.now() + 24 * 60 * 60 * 1000

      const params = [
        card.id,
        card.type,
        card.language,
        card.topic,
        card.difficulty,
        JSON.stringify(card.content),
        card.source,
        card.aiModel || null,
        card.createdAt,
        'learning',
        nextReview,
        1,
        2.5,
        0,
        card.timesSeen + 1,
        card.timesCorrect,
        card.timesWrong + 1,
      ]

      await executeQuery(sql, params)
      logger.info('Card added to dungeon', { cardId: card.id })
    } catch (error) {
      logger.error('Failed to add card to dungeon', { error, cardId: card.id })
      throw error
    }
  }

  async getDueCards(limit: number = 10): Promise<Card[]> {
    try {
      const now = Date.now()

      const sql = `
        SELECT * FROM cards
        WHERE status IN ('learning', 'review')
        AND next_review <= ?
        ORDER BY next_review ASC
        LIMIT ?
      `

      const rows = await executeQuery<any>(sql, [now, limit])
      return rows.map(this.mapRowToCard)
    } catch (error) {
      logger.error('Failed to get due cards', { error })
      return []
    }
  }

  async getOverdueCards(): Promise<Card[]> {
    try {
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000

      const sql = `
        SELECT * FROM cards
        WHERE status IN ('learning', 'review')
        AND next_review < ?
        ORDER BY next_review ASC
      `

      const rows = await executeQuery<any>(sql, [oneDayAgo])
      return rows.map(this.mapRowToCard)
    } catch (error) {
      logger.error('Failed to get overdue cards', { error })
      return []
    }
  }

  async updateCardReview(cardId: string, correct: boolean, responseTime: number): Promise<void> {
    try {
      const sql = 'SELECT * FROM cards WHERE id = ?'
      const rows = await executeQuery<any>(sql, [cardId])

      if (rows.length === 0) {
        throw new Error('Card not found')
      }

      const card = this.mapRowToCard(rows[0])

      const quality = correct ? 4 : 1
      const srsResult = calculateNextReview(
        {
          interval: card.intervalDays,
          easeFactor: card.easeFactor,
          repetitions: card.reviewCount,
        },
        quality
      )

      const newMastery = calculateMasteryScore(
        correct ? card.timesCorrect + 1 : card.timesCorrect,
        correct ? card.timesWrong : card.timesWrong + 1,
        srsResult.repetitions
      )

      const newStatus =
        newMastery >= 80 ? 'mastered' : srsResult.repetitions >= 2 ? 'review' : 'learning'

      const updateSql = `
        UPDATE cards
        SET next_review = ?,
            interval_days = ?,
            ease_factor = ?,
            review_count = ?,
            times_correct = ?,
            times_wrong = ?,
            mastery_score = ?,
            status = ?,
            avg_response_time = ?
        WHERE id = ?
      `

      const avgResponseTime = card.avgResponseTime
        ? Math.round(
            (card.avgResponseTime * card.reviewCount + responseTime) / (card.reviewCount + 1)
          )
        : responseTime

      await executeQuery(updateSql, [
        srsResult.nextReview,
        srsResult.interval,
        srsResult.easeFactor,
        srsResult.repetitions,
        correct ? card.timesCorrect + 1 : card.timesCorrect,
        correct ? card.timesWrong : card.timesWrong + 1,
        newMastery,
        newStatus,
        avgResponseTime,
        cardId,
      ])

      logger.info('Card review updated', { cardId, correct, newStatus })
    } catch (error) {
      logger.error('Failed to update card review', { error, cardId })
      throw error
    }
  }

  async getDungeonStats(): Promise<DungeonStats> {
    try {
      const now = Date.now()

      const totalSql = `
        SELECT COUNT(*) as count FROM cards
        WHERE status IN ('learning', 'review')
      `

      const dueSql = `
        SELECT COUNT(*) as count FROM cards
        WHERE status IN ('learning', 'review')
        AND next_review <= ?
      `

      const overdueSql = `
        SELECT COUNT(*) as count FROM cards
        WHERE status IN ('learning', 'review')
        AND next_review < ?
      `

      const masteredSql = `
        SELECT COUNT(*) as count FROM cards
        WHERE status = 'mastered'
      `

      const byLanguageSql = `
        SELECT language, COUNT(*) as count FROM cards
        WHERE status IN ('learning', 'review')
        GROUP BY language
      `

      const byTopicSql = `
        SELECT topic, COUNT(*) as count FROM cards
        WHERE status IN ('learning', 'review')
        GROUP BY topic
      `

      const [total, due, overdue, mastered, byLanguage, byTopic] = await Promise.all([
        executeQuery<{ count: number }>(totalSql),
        executeQuery<{ count: number }>(dueSql, [now]),
        executeQuery<{ count: number }>(overdueSql, [now - 24 * 60 * 60 * 1000]),
        executeQuery<{ count: number }>(masteredSql),
        executeQuery<{ language: string; count: number }>(byLanguageSql),
        executeQuery<{ topic: string; count: number }>(byTopicSql),
      ])

      return {
        totalCards: total[0]?.count || 0,
        dueToday: due[0]?.count || 0,
        overdue: overdue[0]?.count || 0,
        mastered: mastered[0]?.count || 0,
        byLanguage: byLanguage.reduce(
          (acc, row) => {
            acc[row.language] = row.count
            return acc
          },
          {} as Record<string, number>
        ),
        byTopic: byTopic.reduce(
          (acc, row) => {
            acc[row.topic] = row.count
            return acc
          },
          {} as Record<string, number>
        ),
      }
    } catch (error) {
      logger.error('Failed to get dungeon stats', { error })
      return {
        totalCards: 0,
        dueToday: 0,
        overdue: 0,
        mastered: 0,
        byLanguage: {},
        byTopic: {},
      }
    }
  }

  private mapRowToCard(row: any): Card {
    return {
      id: row.id,
      type: row.type,
      language: row.language,
      topic: row.topic,
      difficulty: row.difficulty,
      content: JSON.parse(row.content),
      source: row.source,
      aiModel: row.ai_model,
      createdAt: row.created_at,
      status: row.status,
      masteryScore: row.mastery_score,
      nextReview: row.next_review,
      intervalDays: row.interval_days,
      easeFactor: row.ease_factor,
      reviewCount: row.review_count,
      timesSeen: row.times_seen,
      timesCorrect: row.times_correct,
      timesWrong: row.times_wrong,
      avgResponseTime: row.avg_response_time,
    }
  }
}

export const dungeonService = new DungeonService()
