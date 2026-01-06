import { Card, Loadout } from '@/types'
import { executeQuery } from '@/core/db/client'
import { geminiClient } from '@/core/ai/geminiClient'
import { CACHE_CONFIG } from '@/constants/config'
import { getBundledCardsByLanguage } from '@/constants/bundledCards'
import { logger } from '@/utils/logger'

export class DeckService {
  async getCachedCards(loadout: Loadout, limit: number): Promise<Card[]> {
    const sevenDaysAgo = Date.now() - CACHE_CONFIG.CACHE_DURATION_DAYS * 24 * 60 * 60 * 1000

    try {
      const placeholders = loadout.topics.map(() => '?').join(',')
      const sql = `
        SELECT * FROM cards
        WHERE language = ?
        AND topic IN (${placeholders})
        AND source = 'ai'
        AND created_at >= ?
        ORDER BY RANDOM()
        LIMIT ?
      `

      const params = [loadout.language, ...loadout.topics, sevenDaysAgo, limit]
      const rows = await executeQuery<any>(sql, params)

      return rows.map((row) => this.mapRowToCard(row))
    } catch (error) {
      logger.error('Failed to get cached cards', { error })
      return []
    }
  }

  async generateNewCards(loadout: Loadout, count: number): Promise<Card[]> {
    try {
      logger.info('Attempting to generate new cards', { loadout, count })

      const recentContents = await this.getRecentContents(loadout)

      const cards = await geminiClient.generateCards(
        {
          language: loadout.language,
          topics: loadout.topics,
          difficulty: loadout.difficulty,
          count,
          previousTopics: [],
        },
        recentContents
      )

      if (cards.length > 0) {
        await this.saveCards(cards)
        logger.info('Successfully generated and saved cards', { count: cards.length })
      }

      return cards
    } catch (error) {
      logger.error('Failed to generate new cards', { error })
      throw error
    }
  }

  async loadCards(loadout: Loadout): Promise<Card[]> {
    try {
      logger.info('Loading cards for loadout', { loadout })

      // Try cache first
      const cached = await this.getCachedCards(loadout, loadout.sessionLength)
      if (cached.length >= loadout.sessionLength) {
        logger.info('Using cached cards', { count: cached.length })
        return cached
      }

      // Try generating new cards
      try {
        const generated = await this.generateNewCards(loadout, loadout.sessionLength)
        if (generated.length >= CACHE_CONFIG.MIN_CACHE_SIZE) {
          logger.info('Using generated cards', { count: generated.length })
          return generated
        }
      } catch (genError) {
        logger.warn('AI generation failed, falling back to bundled cards', { error: genError })
      }

      // Fallback to bundled cards
      const bundled = await this.getBundledCards(loadout, loadout.sessionLength)
      logger.info('Using bundled cards', { count: bundled.length })

      if (bundled.length === 0) {
        throw new Error('No cards available for this loadout')
      }

      return bundled
    } catch (error) {
      logger.error('Failed to load cards', { error })
      throw error
    }
  }

  async saveCards(cards: Card[]): Promise<void> {
    try {
      const sql = `
        INSERT INTO cards (
          id, type, language, topic, difficulty, content,
          source, ai_model, created_at, status, mastery_score,
          interval_days, ease_factor, review_count,
          times_seen, times_correct, times_wrong
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      for (const card of cards) {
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
          card.status,
          card.masteryScore,
          card.intervalDays,
          card.easeFactor,
          card.reviewCount,
          card.timesSeen,
          card.timesCorrect,
          card.timesWrong,
        ]

        await executeQuery(sql, params)
      }

      logger.info('Cards saved successfully', { count: cards.length })
    } catch (error) {
      logger.error('Failed to save cards', { error })
      throw error
    }
  }

  async updateCard(card: Card): Promise<void> {
    try {
      const sql = `
        UPDATE cards
        SET status = ?, mastery_score = ?,
            next_review = ?, interval_days = ?,
            ease_factor = ?, review_count = ?,
            times_seen = ?, times_correct = ?,
            times_wrong = ?, avg_response_time = ?
        WHERE id = ?
      `

      const params = [
        card.status,
        card.masteryScore,
        card.nextReview || null,
        card.intervalDays,
        card.easeFactor,
        card.reviewCount,
        card.timesSeen,
        card.timesCorrect,
        card.timesWrong,
        card.avgResponseTime || null,
        card.id,
      ]

      await executeQuery(sql, params)
    } catch (error) {
      logger.error('Failed to update card', { error, cardId: card.id })
      throw error
    }
  }

  async getBundledCards(loadout: Loadout, limit: number): Promise<Card[]> {
    const bundled = getBundledCardsByLanguage(loadout.language)

    // Filter by topics if specified
    const filtered =
      loadout.topics.length > 0
        ? bundled.filter((card) => loadout.topics.includes(card.topic))
        : bundled

    // Shuffle and limit
    const shuffled = filtered.sort(() => Math.random() - 0.5)
    return shuffled.slice(0, limit)
  }

  private async getRecentContents(loadout: Loadout): Promise<string[]> {
    try {
      const placeholders = loadout.topics.map(() => '?').join(',')
      const sql = `
        SELECT content FROM cards
        WHERE language = ?
        AND topic IN (${placeholders})
        ORDER BY created_at DESC
        LIMIT 10
      `

      const params = [loadout.language, ...loadout.topics]
      const rows = await executeQuery<{ content: string }>(sql, params)

      return rows.map((row) => {
        const content = JSON.parse(row.content)
        return content.question
      })
    } catch (error) {
      logger.warn('Failed to get recent contents', { error })
      return []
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

  async clearOldCache(): Promise<void> {
    try {
      const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000

      const sql = `
        DELETE FROM cards
        WHERE source = 'ai'
        AND created_at < ?
      `

      await executeQuery(sql, [thirtyDaysAgo])
      logger.info('Old cache cleared successfully')
    } catch (error) {
      logger.error('Failed to clear old cache', { error })
    }
  }
}

export const deckService = new DeckService()
