import { Card } from '@/types'
import { executeQuery, executeInsert } from '@/core/db/client'
import { generateContentHash, generateId } from '@/utils/hash'
import { logger } from '@/utils/logger'

export class HistoryService {
  async saveCard(card: Card): Promise<void> {
    try {
      const contentHash = generateContentHash(card)
      const existing = await this.getCardByHash(contentHash)

      if (existing) {
        logger.debug('Card already exists in history', { cardId: card.id })
        return
      }

      const sql = `
        INSERT INTO card_history (
          id, card_id, content, language, topic, type,
          difficulty, generated_at, first_seen_at, content_hash
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      const params = [
        generateId(),
        card.id,
        JSON.stringify(card),
        card.language,
        card.topic,
        card.type,
        card.difficulty,
        card.createdAt,
        Date.now(),
        contentHash,
      ]

      await executeInsert(sql, params)
      logger.info('Card saved to history', { cardId: card.id })
    } catch (error) {
      logger.error('Failed to save card to history', { error, cardId: card.id })
    }
  }

  async getCardByHash(contentHash: string): Promise<Card | null> {
    try {
      const sql = `
        SELECT * FROM card_history
        WHERE content_hash = ?
      `

      const rows = await executeQuery<any>(sql, [contentHash])

      if (rows.length === 0) {
        return null
      }

      return JSON.parse(rows[0].content) as Card
    } catch (error) {
      logger.error('Failed to get card by hash', { error })
      return null
    }
  }

  async getCardsByLanguage(language: string): Promise<Card[]> {
    try {
      const sql = `
        SELECT * FROM card_history
        WHERE language = ?
        ORDER BY generated_at DESC
      `

      const rows = await executeQuery<any>(sql, [language])

      return rows.map((row) => JSON.parse(row.content) as Card)
    } catch (error) {
      logger.error('Failed to get cards by language', { error })
      return []
    }
  }

  async getAllLanguages(): Promise<string[]> {
    try {
      const sql = `
        SELECT DISTINCT language FROM card_history
        ORDER BY language
      `

      const rows = await executeQuery<{ language: string }>(sql)

      return rows.map((row) => row.language)
    } catch (error) {
      logger.error('Failed to get all languages', { error })
      return []
    }
  }

  async getRecentCards(language: string, topic: string, count: number = 10): Promise<string[]> {
    try {
      const sql = `
        SELECT content FROM card_history
        WHERE language = ?
        AND topic = ?
        ORDER BY generated_at DESC
        LIMIT ?
      `

      const rows = await executeQuery<{ content: string }>(sql, [language, topic, count])

      return rows.map((row) => {
        const card = JSON.parse(row.content) as Card
        return card.content.question
      })
    } catch (error) {
      logger.error('Failed to get recent cards', { error })
      return []
    }
  }

  async updateReviewStats(cardId: string): Promise<void> {
    try {
      const sql = `
        UPDATE card_history
        SET times_reviewed = times_reviewed + 1,
            last_reviewed_at = ?
        WHERE card_id = ?
      `

      await executeQuery(sql, [Date.now(), cardId])
    } catch (error) {
      logger.error('Failed to update review stats', { error, cardId })
    }
  }

  async markAsMastered(cardId: string): Promise<void> {
    try {
      const sql = `
        UPDATE card_history
        SET is_mastered = 1
        WHERE card_id = ?
      `

      await executeQuery(sql, [cardId])
    } catch (error) {
      logger.error('Failed to mark as mastered', { error, cardId })
    }
  }

  async getHistoryStats(): Promise<{
    totalCards: number
    totalReviews: number
    masteredCards: number
  }> {
    try {
      const sql = `
        SELECT
          COUNT(*) as totalCards,
          SUM(times_reviewed) as totalReviews,
          SUM(is_mastered) as masteredCards
        FROM card_history
      `

      const rows = await executeQuery<{
        totalCards: number
        totalReviews: number
        masteredCards: number
      }>(sql)

      return rows[0] || { totalCards: 0, totalReviews: 0, masteredCards: 0 }
    } catch (error) {
      logger.error('Failed to get history stats', { error })
      return { totalCards: 0, totalReviews: 0, masteredCards: 0 }
    }
  }
}

export const historyService = new HistoryService()
