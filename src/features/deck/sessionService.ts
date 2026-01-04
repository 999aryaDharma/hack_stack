import { SessionSummary, SessionMode, Loadout } from '@/types'
import { executeQuery, executeInsert } from '@/core/db/client'
import { generateId } from '@/utils/hash'
import { logger } from '@/utils/logger'

export class SessionService {
  async createSession(userId: string, mode: SessionMode, loadout: Loadout): Promise<string> {
    try {
      const sessionId = generateId()

      const sql = `
        INSERT INTO sessions (
          id, user_id, language, topics, difficulty, mode, started_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `

      const params = [
        sessionId,
        userId,
        loadout.language,
        JSON.stringify(loadout.topics),
        loadout.difficulty,
        mode,
        Date.now(),
      ]

      await executeInsert(sql, params)

      logger.info('Session created', { sessionId, mode })

      return sessionId
    } catch (error) {
      logger.error('Failed to create session', { error })
      throw error
    }
  }

  async endSession(sessionId: string, summary: Partial<SessionSummary>): Promise<void> {
    try {
      const endedAt = Date.now()
      const durationMs = summary.startedAt ? endedAt - summary.startedAt : 0

      const sql = `
        UPDATE sessions
        SET cards_total = ?,
            cards_correct = ?,
            cards_wrong = ?,
            cards_skipped = ?,
            max_combo = ?,
            xp_earned = ?,
            ended_at = ?,
            duration_ms = ?
        WHERE id = ?
      `

      const params = [
        summary.cardsTotal || 0,
        summary.cardsCorrect || 0,
        summary.cardsWrong || 0,
        summary.cardsSkipped || 0,
        summary.maxCombo || 0,
        summary.xpEarned || 0,
        endedAt,
        durationMs,
        sessionId,
      ]

      await executeQuery(sql, params)

      logger.info('Session ended', { sessionId, summary })
    } catch (error) {
      logger.error('Failed to end session', { error, sessionId })
      throw error
    }
  }

  async getSessionById(sessionId: string): Promise<SessionSummary | null> {
    try {
      const sql = `
        SELECT * FROM sessions
        WHERE id = ?
      `

      const rows = await executeQuery<any>(sql, [sessionId])

      if (rows.length === 0) {
        return null
      }

      return this.mapRowToSessionSummary(rows[0])
    } catch (error) {
      logger.error('Failed to get session', { error, sessionId })
      return null
    }
  }

  async getUserSessions(userId: string, limit: number = 10): Promise<SessionSummary[]> {
    try {
      const sql = `
        SELECT * FROM sessions
        WHERE user_id = ?
        ORDER BY started_at DESC
        LIMIT ?
      `

      const rows = await executeQuery<any>(sql, [userId, limit])

      return rows.map((row) => this.mapRowToSessionSummary(row))
    } catch (error) {
      logger.error('Failed to get user sessions', { error, userId })
      return []
    }
  }

  async getSessionStats(userId: string): Promise<{
    totalSessions: number
    totalCards: number
    totalCorrect: number
    averageAccuracy: number
    averageDuration: number
  }> {
    try {
      const sql = `
        SELECT
          COUNT(*) as totalSessions,
          SUM(cards_total) as totalCards,
          SUM(cards_correct) as totalCorrect,
          AVG(CAST(cards_correct AS FLOAT) / NULLIF(cards_total, 0) * 100) as averageAccuracy,
          AVG(duration_ms) as averageDuration
        FROM sessions
        WHERE user_id = ?
        AND ended_at IS NOT NULL
      `

      const rows = await executeQuery<{
        totalSessions: number
        totalCards: number
        totalCorrect: number
        averageAccuracy: number
        averageDuration: number
      }>(sql, [userId])

      const result = rows[0]

      return {
        totalSessions: result.totalSessions || 0,
        totalCards: result.totalCards || 0,
        totalCorrect: result.totalCorrect || 0,
        averageAccuracy: Math.round(result.averageAccuracy || 0),
        averageDuration: Math.round(result.averageDuration || 0),
      }
    } catch (error) {
      logger.error('Failed to get session stats', { error, userId })
      return {
        totalSessions: 0,
        totalCards: 0,
        totalCorrect: 0,
        averageAccuracy: 0,
        averageDuration: 0,
      }
    }
  }

  private mapRowToSessionSummary(row: any): SessionSummary {
    const accuracy =
      row.cards_total > 0 ? Math.round((row.cards_correct / row.cards_total) * 100) : 0

    return {
      id: row.id,
      mode: row.mode,
      loadout: {
        language: row.language,
        topics: JSON.parse(row.topics),
        difficulty: row.difficulty,
        sessionLength: row.cards_total,
      },
      cardsTotal: row.cards_total,
      cardsCorrect: row.cards_correct,
      cardsWrong: row.cards_wrong,
      cardsSkipped: row.cards_skipped,
      maxCombo: row.max_combo,
      xpEarned: row.xp_earned,
      startedAt: row.started_at,
      endedAt: row.ended_at,
      durationMs: row.duration_ms,
      accuracy,
    }
  }
}

export const sessionService = new SessionService()
